"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { ySyncPluginKey } from "@tiptap/y-tiptap";
import type { CommentInfo, ShareInfo, User } from "@/types";
import { ACCEPTED_FILE_INPUT, ACCEPTED_IMAGE_INPUT, DEFAULT_DOC_TITLE, MAX_QUOTE_LENGTH, MAX_TITLE_LENGTH } from "@/config";
import { DOC_TEMPLATES } from "@/config/templates";
import { can } from "@/lib/access";
import { api, ApiError, endpoints, errorMessage } from "@/lib/api-client";
import { quoteOf } from "@/lib/comments";
import { downloadDocx, downloadPdf, downloadText, htmlToMarkdown, loadPictures, safeFilename, toHtmlDocument } from "@/lib/export";
import { listSuggestions, resolveSuggestions, withoutSuggestions } from "@/lib/suggestions";
import { useAutosave } from "@/hooks";
import { AppHeader, UserMenu } from "@/components/layout";
import { Alert, AvatarStack, colorFor, ConfirmDialog, Icon, RoleBadge, ShortcutsDialog, Skeleton, useToast } from "@/components/ui";
import { DetailsDialog } from "../DetailsDialog";
import { DocumentOutline } from "../DocumentOutline";
import { EditorHeader } from "../EditorHeader";
import { commentKey, createExtensions } from "../extensions";
import { LinkDialog } from "../LinkDialog";
import { EditorToolbar } from "../EditorToolbar";
import { MenuBar, buildMenus, type EditorMode } from "../MenuBar";
import { OpenDialog } from "../OpenDialog";
import { SaveIndicator } from "../SaveIndicator";
import { SharePanel } from "../SharePanel";
import { PresenceBar } from "../PresenceBar";
import { ReviewPanel, type Draft } from "../ReviewPanel";
import { TableControls } from "../TableControls";
import { TitleInput } from "../TitleInput";
import { useDocumentSession, type DocumentSession } from "../useDocumentSession";
import { VersionHistory } from "../VersionHistory";
import { WordCount } from "../WordCount";

const MODES: { value: EditorMode; label: string }[] = [
  { value: "editing", label: "Editing" },
  { value: "suggesting", label: "Suggesting" },
  { value: "viewing", label: "Viewing" },
];

/** Loads the document and its shared editing state, then hands them to the editor workspace. */
export function DocEditor({ id, user }: { id: string; user: User }) {
  const { session, error, reload } = useDocumentSession(id);

  if (error) {
    return (
      <>
        <AppHeader user={user} />
        <div className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
          <h1 className="text-xl">This document is not available</h1>
          <p className="text-sm text-muted">It may have been deleted, or the owner has not shared it with you.</p>
          <Link href="/" className="inline-block text-sm font-medium text-accent hover:underline">
            Back to documents
          </Link>
        </div>
      </>
    );
  }
  if (!session) {
    return (
      <div className="min-h-screen bg-desk">
        <div className="flex h-16 items-center gap-3 px-4">
          <Skeleton className="h-9 w-7" />
          <Skeleton className="h-5 w-56" />
        </div>
        <div
          className="mx-auto mt-16 max-w-[816px] bg-sheet p-16 shadow-[var(--shadow-sheet)]"
          aria-label="Loading document"
        >
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-11/12" />
          <Skeleton className="mt-3 h-4 w-4/5" />
        </div>
      </div>
    );
  }
  // The key rebuilds the editor after a reload (restore, or a change of access).
  return <EditorWorkspace key={session.key} session={session} user={user} onReload={reload} />;
}

function EditorWorkspace({ session, user, onReload }: { session: DocumentSession; user: User; onReload: () => void }) {
  const { doc, provider } = session;
  const router = useRouter();
  const toast = useToast();
  const canEdit = can(doc.role, "edit");
  const canComment = can(doc.role, "comment");
  const isOwner = doc.role === "owner";
  // A reader of a document nobody has edited yet has no shared state: they see the saved copy.
  const [collaborative] = useState(() => provider.hasSharedState);
  const status = useSyncExternalStore(provider.subscribe, () => provider.status, () => provider.status);
  const [shares, setShares] = useState<ShareInfo[]>(doc.shares);
  const [showShare, setShowShare] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(doc.title);
  const [zoom, setZoom] = useState(100);
  const [outlineOpen, setOutlineOpen] = useState(true);
  const [linkOpen, setLinkOpen] = useState(false);
  const [showOpen, setShowOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [mode, setMode] = useState<EditorMode>("editing");
  const [showReview, setShowReview] = useState(false);
  const [comments, setComments] = useState<CommentInfo[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [activeComment, setActiveComment] = useState<string | null>(null);
  const editable = canEdit && mode !== "viewing";
  // A blank document opens with the cursor on the page, ready for typing.
  const startsBlank = doc.content === "" || doc.content === "<p></p>";
  const titleRef = useRef<HTMLInputElement>(null);
  const insertInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);

  const editorRef = useRef<Editor | null>(null);
  const mounted = useRef(true);
  const modeRef = useRef(mode);
  const insertImageRef = useRef<(file: File) => void>(() => {});
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const saveContent = useCallback(
    async (scheduled: string) => {
      // Send our own changes first, so the saved copy and the shared state agree.
      await provider.flush();
      const current = editorRef.current;
      const content = current && !current.isDestroyed ? current.getHTML() : scheduled;
      try {
        await api.patch(endpoints.document(doc.id), { content, epoch: provider.epoch, syncCursor: provider.cursor });
      } catch (e) {
        if (!(e instanceof ApiError) || e.status !== 409) throw e;
        if (mounted.current) onReload(); // the document was restored meanwhile
      }
    },
    [doc.id, provider, onReload],
  );
  const autosave = useAutosave(saveContent);

  /** Pasted or dropped pictures are uploaded; returns false when there are none. */
  function takeImages(files: FileList | undefined) {
    const images = [...(files ?? [])].filter((f) => f.type.startsWith("image/"));
    if (!images.length || !canEdit) return false;
    if (modeRef.current !== "editing") toast("Switch to Editing mode to add pictures", "info");
    else images.forEach((f) => insertImageRef.current(f));
    return true;
  }

  const editor = useEditor({
    extensions: createExtensions(canEdit, collaborative ? { provider, user: { name: user.name, color: colorFor(user.id) } } : undefined),
    // With a shared state the content comes from it.
    ...(collaborative ? {} : { content: doc.content }),
    editable: canEdit,
    immediatelyRender: false,
    autofocus: canEdit && startsBlank ? "start" : false,
    editorProps: {
      attributes: { class: "doc-content focus:outline-none", "aria-label": "Document content" },
      handlePaste: (_view, event) => takeImages(event.clipboardData?.files),
      handleDrop: (_view, event) => {
        const taken = takeImages(event.dataTransfer?.files);
        if (taken) event.preventDefault();
        return taken;
      },
    },
    onCreate: ({ editor: e }) => {
      editorRef.current = e;
    },
    // Only this person's changes are saved, so opening a document never bumps "last modified".
    onUpdate: ({ editor: e, transaction }) => {
      const sync = transaction.getMeta(ySyncPluginKey);
      if (!canEdit || (sync?.isChangeOrigin && !sync.isUndoRedoOperation)) return;
      editorRef.current = e;
      provider.editing = true;
      if (typingTimer.current) clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => (provider.editing = false), 4000);
      autosave.schedule(e.getHTML());
    },
  });

  // Someone created the shared state after we opened the saved copy: join it.
  useEffect(() => {
    if (!collaborative && provider.hasSharedState) onReload();
  }, [collaborative, status, provider, onReload]);

  useEffect(() => {
    modeRef.current = mode;
    if (!editor || editor.isDestroyed) return;
    const storage = editor.storage.suggestionMode;
    let lastNotice = 0;
    storage.active = mode === "suggesting";
    storage.author = { id: user.id, name: user.name };
    storage.onBlocked = () => {
      if (Date.now() - lastNotice < 4000) return;
      lastNotice = Date.now();
      toast("Suggestions cover adding, deleting and replacing text. Switch to Editing for anything else.", "info");
    };
    editor.setEditable(editable, false);
  }, [editor, mode, editable, user, toast]);

  useEffect(() => {
    api.get<{ comments: CommentInfo[] }>(endpoints.comments(doc.id)).then((r) => setComments(r.comments), () => {});
  }, [doc.id, status.commentsStamp]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const storage = editor.storage.commentHighlights;
    storage.anchors = [
      ...comments.filter((c) => !c.parentId && !c.resolved && c.quote).map((c) => ({ id: c.id, quote: c.quote!, position: c.position ?? 0 })),
      ...(draft ? [{ id: "draft", ...draft }] : []),
    ];
    storage.activeId = draft ? "draft" : activeComment;
    storage.onSelect = (id) => {
      setActiveComment(id);
      setShowReview(true);
    };
    editor.view.dispatch(editor.state.tr.setMeta(commentKey, true));
  }, [editor, comments, draft, activeComment]);

  const isBlank = useEditorState({ editor, selector: ({ editor: e }) => e?.isEmpty ?? false });
  const suggestions = useEditorState({ editor, selector: ({ editor: e }) => (e ? listSuggestions(e.state.doc) : []) }) ?? [];

  const startComment = useCallback(() => {
    if (!editor || !canComment) return;
    // The browser's selection also works on a read-only page.
    const selected = window.getSelection();
    let { from, to } = editor.state.selection;
    if (selected && !selected.isCollapsed && editor.view.dom.contains(selected.anchorNode) && editor.view.dom.contains(selected.focusNode)) {
      const a = editor.view.posAtDOM(selected.anchorNode!, selected.anchorOffset);
      const b = editor.view.posAtDOM(selected.focusNode!, selected.focusOffset);
      [from, to] = a < b ? [a, b] : [b, a];
    }
    const quote = quoteOf(editor.state.doc, from, to).slice(0, MAX_QUOTE_LENGTH);
    setShowReview(true);
    if (!quote.trim()) return toast("Select the text you want to comment on", "info");
    setDraft({ quote, position: from });
  }, [editor, canComment, toast]);

  async function changeComments(request: () => Promise<{ comments: CommentInfo[] }>) {
    try {
      setComments((await request()).comments);
      return true;
    } catch (e) {
      toast(errorMessage(e), "error");
      return false;
    }
  }

  async function addComment(body: string, parentId?: string) {
    const ok = await changeComments(() => api.post(endpoints.comments(doc.id), parentId ? { body, parentId } : { body, ...draft }));
    if (ok && !parentId) setDraft(null);
    return ok;
  }

  const openHistory = useCallback(async () => {
    await autosave.flush();
    setShowHistory(true);
  }, [autosave]);

  const insertImage = useCallback(
    async (file: File) => {
      try {
        const { src } = await api.upload<{ src: string }>(endpoints.images(doc.id), file);
        editorRef.current?.chain().focus().setImage({ src, alt: file.name }).run();
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [doc.id],
  );
  useEffect(() => {
    insertImageRef.current = insertImage;
  }, [insertImage]);

  // Shortcuts that the browser would otherwise take: save, clear formatting, shortcut help.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.altKey && e.code === "KeyM") {
        e.preventDefault();
        startComment();
      } else if (mod && e.altKey && e.shiftKey && e.code === "KeyH") {
        e.preventDefault();
        if (canEdit) openHistory();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        autosave.flush();
      } else if (mod && e.key.toLowerCase() === "o") {
        e.preventDefault();
        setShowOpen(true);
      } else if (mod && e.key === "\\" && canEdit) {
        e.preventDefault();
        editor?.chain().focus().unsetAllMarks().clearNodes().run();
      } else if (mod && e.key.toLowerCase() === "k" && canEdit) {
        e.preventDefault();
        setLinkOpen(true);
      } else if (mod && e.altKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        setOutlineOpen((v) => !v);
      } else if (mod && e.key === "/") {
        e.preventDefault();
        setShowShortcuts(true);
      } else if (e.key === "Escape") {
        setShowShare(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [autosave, editor, canEdit, startComment, openHistory]);

  // Exports show the text without pending suggestions.
  const exportAs = useCallback(
    async (kind: "md" | "html" | "pdf" | "docx") => {
      if (!editor) return;
      const name = safeFilename(title);
      try {
        if (kind === "pdf") await downloadPdf(`${name}.pdf`, title, editor.getJSON());
        else if (kind === "docx") await downloadDocx(`${name}.docx`, title, editor.getJSON());
        else if (kind === "md") {
          const html = withoutSuggestions(editor.getHTML()).replaceAll('src="/api/images/', `src="${window.location.origin}/api/images/`);
          downloadText(`${name}.md`, `# ${title}\n\n${htmlToMarkdown(html)}`, "text/markdown");
        } else {
          // The web page carries its pictures, so it works outside the app.
          const pictures = await loadPictures(editor.getJSON());
          const html = withoutSuggestions(editor.getHTML()).replace(/src="(\/api\/images\/[^"]+)"/g, (all, src) =>
            pictures.has(src) ? `src="${pictures.get(src)!.dataUrl}"` : all,
          );
          downloadText(`${name}.html`, toHtmlDocument(title, html), "text/html");
        }
        toast(`Downloaded ${name}.${kind}`);
      } catch (e) {
        console.error(e);
        toast("Could not export the document", "error");
      }
    },
    [editor, title, toast],
  );

  const uploadInto = useCallback(
    async (file: File) => {
      if (!editor) return;
      setError(null);
      try {
        const { html } = await api.upload<{ html: string }>(endpoints.importInto(doc.id), file);
        editor.chain().focus().insertContent(html).run();
        toast(`Inserted ${file.name}`);
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [editor, toast, doc.id],
  );

  const uploadAsNew = useCallback(
    async (file: File) => {
      try {
        const { id } = await api.upload<{ id: string }>(endpoints.importAsNew, file);
        toast(`Imported ${file.name}`);
        router.push(`/docs/${id}`);
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [router, toast],
  );

  // Like a word processor, new documents open in their own tab. The tab is opened before the
  // request so the browser does not block it; if it is blocked anyway, this tab navigates.
  const createInNewTab = useCallback(
    async (body: { title: string; content?: string }) => {
      const tab = window.open("about:blank", "_blank");
      if (tab) tab.opener = null;
      try {
        const { id } = await api.post<{ id: string }>(endpoints.documents, body);
        if (tab) tab.location.replace(`/docs/${id}`);
        else router.push(`/docs/${id}`);
      } catch (e) {
        tab?.close();
        toast(errorMessage(e), "error");
      }
    },
    [router, toast],
  );

  const menus = useMemo(() => {
    const c = () => editor?.chain().focus();
    return buildMenus({
      canEdit,
      isOwner,
      canComment,
      mode,
      actions: {
        newDocument: () => createInNewTab({ title: DEFAULT_DOC_TITLE }),
        newFromTemplate: (t) => createInNewTab({ title: t.title, content: t.html }),
        openDocument: () => setShowOpen(true),
        makeCopy: () => createInNewTab({ title: `Copy of ${title}`.slice(0, MAX_TITLE_LENGTH), content: editor?.getHTML() }),
        details: () => setShowDetails(true),
        importAsNew: () => importInput.current?.click(),
        insertFile: () => insertInput.current?.click(),
        rename: () => {
          titleRef.current?.focus();
          titleRef.current?.select();
        },
        share: () => setShowShare(true),
        exportMarkdown: () => exportAs("md"),
        exportPdf: () => exportAs("pdf"),
        exportDocx: () => exportAs("docx"),
        comment: startComment,
        showReview: () => setShowReview(true),
        versionHistory: openHistory,
        setMode,
        insertImage: () => imageInput.current?.click(),
        insertTable: () => c()?.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
        exportHtml: () => exportAs("html"),
        deleteDocument: () => setConfirmDelete(true),
        undo: () => c()?.undo().run(),
        redo: () => c()?.redo().run(),
        selectAll: () => c()?.selectAll().run(),
        horizontalRule: () => c()?.setHorizontalRule().run(),
        bold: () => c()?.toggleBold().run(),
        italic: () => c()?.toggleItalic().run(),
        underline: () => c()?.toggleUnderline().run(),
        strike: () => c()?.toggleStrike().run(),
        paragraph: () => c()?.setParagraph().run(),
        heading: (level) => c()?.toggleHeading({ level }).run(),
        bulletList: () => c()?.toggleBulletList().run(),
        orderedList: () => c()?.toggleOrderedList().run(),
        clearFormatting: () => c()?.unsetAllMarks().clearNodes().run(),
        shortcuts: () => setShowShortcuts(true),
        link: () => setLinkOpen(true),
        checklist: () => c()?.toggleTaskList().run(),
        highlight: () => c()?.toggleHighlight().run(),
        align: (value) => c()?.setTextAlign(value).run(),
        toggleOutline: () => setOutlineOpen((v) => !v),
        zoom: setZoom,
        print: () => window.print(),
      },
      outlineVisible: outlineOpen,
      zoom,
    });
  }, [editor, canEdit, isOwner, canComment, mode, exportAs, outlineOpen, zoom, title, createInNewTab, startComment, openHistory]);

  const toolbarUi = useMemo(() => ({ openLink: () => setLinkOpen(true), print: () => window.print() }), []);

  function applyLink(href: string) {
    if (!editor) return;
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive("link")) {
      editor
        .chain()
        .focus()
        .insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
  }

  async function deleteDocument() {
    setDeleting(true);
    try {
      await api.del(endpoints.document(doc.id));
      toast(`Deleted "${title}"`);
      router.push("/");
    } catch (e) {
      toast(errorMessage(e), "error");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const people = [{ id: doc.ownerId, name: doc.ownerName }, ...shares.map((s) => ({ id: s.userId, name: s.name }))];
  const openThreads = comments.filter((c) => !c.parentId && !c.resolved).length + suggestions.length;
  const fileInput = (ref: typeof insertInput, onFile: (f: File) => void, accept: string = ACCEPTED_FILE_INPUT) => (
    <input
      ref={ref}
      type="file"
      accept={accept}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) onFile(file);
      }}
    />
  );

  return (
    <div className="min-h-screen bg-desk pb-12 print:bg-white print:pb-0">
      <EditorHeader
        title={
          <TitleInput
            docId={doc.id}
            initialTitle={doc.title}
            editable={can(doc.role, "rename")}
            onSaved={setTitle}
            inputRef={titleRef}
            remoteTitle={status.title}
          />
        }
        badges={
          <>
            {!isOwner && <RoleBadge role={doc.role} />}
            {canEdit && <SaveIndicator status={autosave.status} error={autosave.error} onRetry={autosave.flush} />}
          </>
        }
        menu={<MenuBar menus={menus} />}
        actions={
          <>
            <PresenceBar peers={status.peers} online={status.online} />
            {!status.peers.length && (
              <span className="hidden md:block">
                <AvatarStack people={people} />
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              aria-expanded={showReview}
              aria-label={`Comments and suggestions (${openThreads} open)`}
              title="Comments and suggestions"
              className="flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-sm text-ink-soft hover:bg-black/5"
            >
              <Icon name="comment" size={20} />
              {openThreads > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white">{openThreads}</span>}
            </button>
            <button
              type="button"
              onClick={() => setShowShare(true)}
              aria-expanded={showShare}
              className="flex h-10 items-center gap-2 rounded-full bg-highlight px-5 text-sm font-medium text-[#001d35] hover:shadow-md"
            >
              <Icon name="lock" size={16} />
              Share
            </button>
            <UserMenu user={user} />
          </>
        }
      />

      {canEdit && editor && (
        <div className="sticky top-[72px] z-20 bg-desk px-3 py-1.5 sm:px-4 print:hidden">
          <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-xl bg-toolbar px-2 py-0.5 sm:rounded-full sm:px-3">
            <EditorToolbar editor={editor} ui={toolbarUi} zoom={zoom} onZoom={setZoom} suggesting={mode !== "editing"} />
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                disabled={mode !== "editing"}
                onMouseDown={(e) => e.preventDefault()} // keep the cursor in the document
                onClick={() => imageInput.current?.click()}
                aria-label="Insert image"
                title="Insert image"
                className="grid h-8 w-8 place-items-center rounded text-ink-soft hover:bg-black/5 disabled:opacity-40"
              >
                <Icon name="image" size={16} />
              </button>
              <button
                type="button"
                disabled={mode !== "editing"}
                onMouseDown={(e) => e.preventDefault()} // keep the cursor in the document
                onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                aria-label="Insert table"
                title="Insert table"
                className="grid h-8 w-8 place-items-center rounded text-ink-soft hover:bg-black/5 disabled:opacity-40"
              >
                <Icon name="table" size={16} />
              </button>
              <button
                type="button"
                disabled={mode !== "editing"}
                onMouseDown={(e) => e.preventDefault()} // keep the cursor in the document
                onClick={() => insertInput.current?.click()}
                title="Insert content from a .txt, .md or .docx file"
                className="flex h-8 shrink-0 items-center gap-1.5 rounded px-2 text-sm text-ink-soft hover:bg-black/5 disabled:opacity-40"
              >
                <Icon name="upload" size={16} />
                <span className="hidden sm:inline">Insert file</span>
              </button>
              <select
                aria-label="Editing mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as EditorMode)}
                className="h-8 rounded-full border border-line bg-sheet px-2 text-sm text-ink-soft focus:border-accent focus:outline-none"
              >
                {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>
          {mode === "editing" && <TableControls editor={editor} />}
        </div>
      )}
      {fileInput(insertInput, uploadInto)}
      {fileInput(importInput, uploadAsNew)}
      {fileInput(imageInput, insertImage, ACCEPTED_IMAGE_INPUT)}

      <div className={`relative flex justify-center px-2 pt-4 sm:pt-5 print:p-0 ${showReview ? "lg:pr-[340px]" : ""}`}>
        {editor && outlineOpen && (
          <aside className={`absolute left-4 top-6 hidden print:hidden ${showReview ? "2xl:block" : "xl:block"}`}>
            <div className="sticky top-32">
              <DocumentOutline editor={editor} onClose={() => setOutlineOpen(false)} />
            </div>
          </aside>
        )}
        {editor && !outlineOpen && (
          <button
            type="button"
            onClick={() => setOutlineOpen(true)}
            aria-label="Show document tabs"
            title="Show document tabs (Ctrl+Alt+H)"
            className="absolute left-4 top-6 hidden h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-black/5 xl:grid print:hidden"
          >
            <Icon name="outline" size={20} />
          </button>
        )}
        <div className="w-full max-w-[816px]" style={{ zoom: zoom / 100 }}>
          {(!canEdit || mode === "suggesting") && (
            <p className="mb-3 flex items-center gap-2 rounded-lg bg-accent-soft print:hidden px-4 py-2.5 text-sm text-[#041e49]">
              <Icon name={canEdit ? "pencil" : "lock"} size={16} />
              {canEdit
                ? "Suggesting: your changes are marked until someone accepts them."
                : canComment
                  ? `You can comment but not edit. Ask ${doc.ownerName} if you need to edit.`
                  : `You have view access. Ask ${doc.ownerName} if you need to edit.`}
            </p>
          )}
          {error && (
            <div className="mb-3">
              <Alert message={error} onClose={() => setError(null)} />
            </div>
          )}
          <article className="min-h-[1056px] bg-sheet px-6 py-10 shadow-[var(--shadow-sheet)] sm:px-[96px] sm:py-[96px] print:min-h-0 print:p-0 print:shadow-none">
            <EditorContent editor={editor} />
            {canEdit && mode === "editing" && editor && isBlank && (
              <div aria-label="Start with a template" role="group" className="mt-6 flex flex-wrap justify-center gap-2 print:hidden">
                {DOC_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => editor.chain().focus().setContent(t.html, { emitUpdate: true }).run()}
                    className="flex items-center gap-2 rounded-full border border-line bg-sheet px-4 py-2 text-sm text-ink-soft hover:bg-black/5"
                  >
                    <Icon name="outline" size={16} />
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </article>
        </div>
      </div>

      {editor && (
        <footer className="fixed bottom-3 left-3 z-10 print:hidden rounded-md bg-sheet px-3 py-1 shadow-[var(--shadow-sheet)]">
          <WordCount editor={editor} />
        </footer>
      )}

      {showShare && (
        <div
          className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share document"
          onMouseDown={() => setShowShare(false)}
        >
          <div
            className="animate-dialog-in h-[min(620px,90vh)] w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <SharePanel
              docId={doc.id}
              docTitle={title}
              ownerId={doc.ownerId}
              ownerName={doc.ownerName}
              shares={shares}
              isOwner={isOwner}
              onChange={setShares}
              onClose={() => setShowShare(false)}
            />
          </div>
        </div>
      )}

      {showReview && (
        <ReviewPanel
          user={user}
          comments={comments}
          suggestions={suggestions}
          draft={draft}
          activeId={activeComment}
          canComment={canComment}
          canResolveSuggestions={canEdit}
          isOwner={isOwner}
          topClass={canEdit ? "top-[118px]" : "top-[72px]"}
          onStart={startComment}
          onAdd={addComment}
          onCancelDraft={() => setDraft(null)}
          onSelect={setActiveComment}
          onResolve={(id, resolved) => changeComments(() => api.patch(endpoints.comment(doc.id, id), { resolved }))}
          onDelete={(id) => changeComments(() => api.del(endpoints.comment(doc.id, id)))}
          onSuggestion={(id, accept) => editor?.view.dispatch(resolveSuggestions(editor.state, id, accept))}
          onClose={() => {
            setShowReview(false);
            setDraft(null);
          }}
        />
      )}
      {showHistory && <VersionHistory docId={doc.id} onRestored={onReload} onClose={() => setShowHistory(false)} />}

      <LinkDialog
        open={linkOpen}
        initialUrl={(editor?.getAttributes("link").href as string | undefined) ?? ""}
        onApply={applyLink}
        onRemove={() => {
          editor?.chain().focus().extendMarkRange("link").unsetLink().run();
          setLinkOpen(false);
        }}
        onClose={() => setLinkOpen(false)}
      />
      <OpenDialog open={showOpen} currentId={doc.id} onUpload={() => importInput.current?.click()} onClose={() => setShowOpen(false)} />
      {editor && showDetails && (
        <DetailsDialog editor={editor} title={title} ownerName={doc.ownerName} role={doc.role} updatedAt={doc.updatedAt} onClose={() => setShowDetails(false)} />
      )}
      <ShortcutsDialog open={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <ConfirmDialog
        open={confirmDelete}
        title="Move to trash?"
        description={`"${title}" will be deleted for you and everyone it is shared with. This cannot be undone.`}
        confirmLabel="Delete document"
        busy={deleting}
        onConfirm={deleteDocument}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
