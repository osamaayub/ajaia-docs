"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { DocDetail, ShareInfo, User } from "@/types";
import { ACCEPTED_FILE_INPUT, DEFAULT_DOC_TITLE, MAX_TITLE_LENGTH } from "@/config";
import { DOC_TEMPLATES } from "@/config/templates";
import { can } from "@/lib/access";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { downloadText, htmlToMarkdown, safeFilename, toHtmlDocument } from "@/lib/export";
import { useAutosave } from "@/hooks";
import { AppHeader, UserMenu } from "@/components/layout";
import { Alert, AvatarStack, ConfirmDialog, Icon, RoleBadge, ShortcutsDialog, Skeleton, useToast } from "@/components/ui";
import { DetailsDialog } from "../DetailsDialog";
import { DocumentOutline } from "../DocumentOutline";
import { EditorHeader } from "../EditorHeader";
import { createExtensions } from "../extensions";
import { LinkDialog } from "../LinkDialog";
import { EditorToolbar } from "../EditorToolbar";
import { MenuBar, buildMenus } from "../MenuBar";
import { OpenDialog } from "../OpenDialog";
import { SaveIndicator } from "../SaveIndicator";
import { SharePanel } from "../SharePanel";

import { TitleInput } from "../TitleInput";
import { WordCount } from "../WordCount";

/** Loads the document, then hands it to the editor workspace. */
export function DocEditor({ id, user }: { id: string; user: User }) {
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<DocDetail>(endpoints.document(id)).then(setDoc, (e) => setError(errorMessage(e)));
  }, [id]);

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
  if (!doc) {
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
  return <EditorWorkspace doc={doc} user={user} />;
}

function EditorWorkspace({ doc, user }: { doc: DocDetail; user: User }) {
  const router = useRouter();
  const toast = useToast();
  const canEdit = can(doc.role, "edit");
  const isOwner = doc.role === "owner";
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
  // A blank document opens with the cursor on the page, ready for typing.
  const startsBlank = doc.content === "" || doc.content === "<p></p>";
  const titleRef = useRef<HTMLInputElement>(null);
  const insertInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const lastSavedHtml = useRef<string | null>(null);
  const latestHtml = useRef<string | null>(null);
  const dirty = useRef(false);
  const saveContent = useCallback((content: string) =>
      api.patch(endpoints.document(doc.id), { content }).then((r) => {
        lastSavedHtml.current = content;
        if (content === latestHtml.current) dirty.current = false;
        return r;
      }), [doc.id]);
  const autosave = useAutosave(saveContent);

  const editor = useEditor({
    extensions: createExtensions(canEdit),
    content: doc.content,
    editable: canEdit,
    immediatelyRender: false,
    autofocus: canEdit && startsBlank ? "start" : false,
    editorProps: { attributes: { class: "doc-content focus:outline-none", "aria-label": "Document content" } },
    onCreate: ({ editor: e }) => {
      lastSavedHtml.current = e.getHTML();
    },
    // Only real changes are saved, so opening or clicking a document never bumps "last modified".
    onUpdate: ({ editor: e }) => {
      const html = e.getHTML();
      latestHtml.current = html;
      if (html === lastSavedHtml.current && !dirty.current) return;
      dirty.current = true;
      autosave.schedule(html);
    },
  });

  const isBlank = useEditorState({ editor, selector: ({ editor: e }) => e?.isEmpty ?? false });

  // Shortcuts that the browser would otherwise take: save, clear formatting, shortcut help.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") {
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
  }, [autosave, editor, canEdit]);

  const exportAs = useCallback(
    (kind: "md" | "html") => {
      if (!editor) return;
      const name = safeFilename(title);
      const html = editor.getHTML();
      if (kind === "md") downloadText(`${name}.md`, `# ${title}\n\n${htmlToMarkdown(html)}`, "text/markdown");
      else downloadText(`${name}.html`, toHtmlDocument(title, html), "text/html");
      toast(`Downloaded ${name}.${kind}`);
    },
    [editor, title, toast],
  );

  const uploadInto = useCallback(
    async (file: File) => {
      if (!editor) return;
      setError(null);
      try {
        const { html } = await api.upload<{ html: string }>(endpoints.importConvert, file);
        editor.chain().focus().insertContent(html).run();
        toast(`Inserted ${file.name}`);
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [editor, toast],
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
  }, [editor, canEdit, isOwner, exportAs, outlineOpen, zoom, title, createInNewTab]);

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
  const fileInput = (ref: typeof insertInput, onFile: (f: File) => void) => (
    <input
      ref={ref}
      type="file"
      accept={ACCEPTED_FILE_INPUT}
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
            <span className="hidden md:block">
              <AvatarStack people={people} />
            </span>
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
            <EditorToolbar editor={editor} ui={toolbarUi} zoom={zoom} onZoom={setZoom} />
            <button
              type="button"
              onClick={() => insertInput.current?.click()}
              title="Insert content from a .txt, .md or .docx file"
              className="flex h-8 shrink-0 items-center gap-1.5 rounded px-2 text-sm text-ink-soft hover:bg-black/5"
            >
              <Icon name="upload" size={16} />
              <span className="hidden sm:inline">Insert file</span>
            </button>
          </div>
        </div>
      )}
      {fileInput(insertInput, uploadInto)}
      {fileInput(importInput, uploadAsNew)}

      <div className="relative flex justify-center px-2 pt-4 sm:pt-5 print:p-0">
        {editor && outlineOpen && (
          <aside className="absolute left-4 top-6 hidden xl:block print:hidden">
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
          {!canEdit && (
            <p className="mb-3 flex items-center gap-2 rounded-lg bg-accent-soft print:hidden px-4 py-2.5 text-sm text-[#041e49]">
              <Icon name="lock" size={16} /> You have view access. Ask {doc.ownerName} if you need to edit.
            </p>
          )}
          {error && (
            <div className="mb-3">
              <Alert message={error} onClose={() => setError(null)} />
            </div>
          )}
          <article className="min-h-[1056px] bg-sheet px-6 py-10 shadow-[var(--shadow-sheet)] sm:px-[96px] sm:py-[96px] print:min-h-0 print:p-0 print:shadow-none">
            <EditorContent editor={editor} />
            {canEdit && editor && isBlank && (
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
