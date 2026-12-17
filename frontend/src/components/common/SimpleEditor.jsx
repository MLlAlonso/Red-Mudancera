"use client";

import { useEffect, useRef } from "react";
import { sanitizarHtml } from "@/utils/sanitizarHtml";

export default function SimpleEditor({ value = "", onChange, placeholder = "Escribe aquí...",}) {
    const editorRef = useRef(null);

    useEffect(() => {
        const editor = editorRef.current;
        if (!editor) return;
        if (document.activeElement === editor) return;
        const contenido = sanitizarHtml(value);

        if (editor.innerHTML !== contenido) {
            editor.innerHTML = contenido;
        }
    }, [value]);

    const handleInput = () => {
        const editor = editorRef.current;
        if (!editor) return;
        const html = editor.innerHTML === "<br>" ? "" : editor.innerHTML;
        onChange?.(html);
    };

    const ejecutarFormato = (comando) => {
        const editor = editorRef.current;
        if (!editor) return;
        editor.focus();
        document.execCommand(comando, false, null);
        handleInput();
    };

    const insertarLista = (tipo) => {
        ejecutarFormato( tipo === "ordenada" ? "insertOrderedList" : "insertUnorderedList" );
    };

    return (
        <div className="simple-editor">
            <div className="simple-editor__toolbar">
                <button
                    type="button"
                    title="Negrita"
                    aria-label="Negrita"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("bold")}
                >
                    <strong>B</strong>
                </button>

                <button
                    type="button"
                    title="Cursiva"
                    aria-label="Cursiva"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("italic")}
                >
                    <em>I</em>
                </button>

                <button
                    type="button"
                    title="Subrayado"
                    aria-label="Subrayado"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("underline")}
                >
                    <span style={{ textDecoration: "underline" }}>U</span>
                </button>

                <span className="simple-editor__separator" />

                <button
                    type="button"
                    title="Lista con viñetas"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertarLista("desordenada")}
                >
                    • Lista
                </button>

                <button
                    type="button"
                    title="Lista numerada"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertarLista("ordenada")}
                >
                    1. Lista
                </button>

                <span className="simple-editor__separator" />

                <button
                    type="button"
                    title="Alinear a la izquierda"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("justifyLeft")}
                >
                    Izquierda
                </button>

                <button
                    type="button"
                    title="Alinear al centro"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("justifyCenter")}
                >
                    Centro
                </button>

                <button
                    type="button"
                    title="Alinear a la derecha"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => ejecutarFormato("justifyRight")}
                >
                    Derecha
                </button>
            </div>

            <div
                ref={editorRef}
                className="simple-editor__content"
                contentEditable
                suppressContentEditableWarning
                dir="ltr"
                data-placeholder={placeholder}
                tabIndex={0}
                onInput={handleInput}
            />
        </div>
    );
}