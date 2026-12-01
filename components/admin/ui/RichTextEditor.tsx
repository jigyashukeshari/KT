"use client";

import React, { useRef } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface RichTextEditorProps {
  value: string;
  onChange: (data: string) => void;
}

export default function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  // Keep a stable ref to the latest initial value so onReady can use it
  // without CKEditor re-mounting every time the parent re-renders.
  const initialValue = useRef(value);

  return (
    <div className="prose max-w-none">
      <CKEditor
        editor={ClassicEditor as any}
        onReady={(editor) => {
          // Set data once when the editor mounts (handles initial load + tab re-entry)
          editor.setData(initialValue.current || "");
        }}
        onChange={(_event, editor) => {
          // Keep parent state in sync; editor manages its own internal state
          const data = editor.getData();
          initialValue.current = data;
          onChange(data);
        }}
        config={{
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "link",
            "bulletedList",
            "numberedList",
            "blockQuote",
            "|",
            "undo",
            "redo",
          ],
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              { model: "heading1", view: "h2", title: "Heading 1", class: "ck-heading_heading1" },
              { model: "heading2", view: "h3", title: "Heading 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h4", title: "Heading 3", class: "ck-heading_heading3" },
            ],
          },
        }}
      />
      <style jsx global>{`
        .ck-editor__editable_inline {
          min-height: 350px;
          font-size: 1rem;
          line-height: 1.7;
          padding: 1rem 1.25rem;
        }
        .ck-toolbar {
          border-radius: 6px 6px 0 0 !important;
        }
        .ck-editor__editable {
          border-radius: 0 0 6px 6px !important;
        }
      `}</style>
    </div>
  );
}
