export function sanitizarHtml(html = "") {
    if (typeof window === "undefined" || !html) {
        return html || "";
    }

    const parser = new DOMParser();
    const documento = parser.parseFromString(String(html), "text/html");

    const etiquetasPermitidas = new Set([
        "DIV",
        "P",
        "BR",
        "B",
        "STRONG",
        "I",
        "EM",
        "U",
        "SPAN",
        "UL",
        "OL",
        "LI",
    ]);

    const alinearPermitido = new Set([
        "left",
        "center",
        "right",
        "justify",
    ]);

    const limpiarNodo = (nodo) => {
        if (nodo.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(nodo.textContent);
        }

        if (nodo.nodeType !== Node.ELEMENT_NODE) {
            return document.createDocumentFragment();
        }

        const etiqueta = nodo.tagName;

        // Eliminar etiquetas no permitidas conservando su texto e hijos.
        if (!etiquetasPermitidas.has(etiqueta)) {
            const fragmento = document.createDocumentFragment();
            Array.from(nodo.childNodes).forEach((hijo) => { fragmento.appendChild(limpiarNodo(hijo)); });
            return fragmento;
        }

        const elemento = document.createElement(etiqueta.toLowerCase());
        const alineacion = nodo.style?.textAlign?.toLowerCase();

        if (alinearPermitido.has(alineacion)) {
            elemento.style.textAlign = alineacion;
        }

        Array.from(nodo.childNodes).forEach((hijo) => {
            elemento.appendChild(limpiarNodo(hijo));
        });

        return elemento;
    };

    const resultado = document.createElement("div");

    Array.from(documento.body.childNodes).forEach((nodo) => {
        resultado.appendChild(limpiarNodo(nodo));
    });

    return resultado.innerHTML;
}