export default function Icon({ name, size = 22 }) {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        focusable: false,
    };

    const paths = {
        truck: (
            <>
                <path d="M3 6h11v12H3z" />
                <path d="M14 10h4l3 3v5h-7z" />
                <circle cx="7.5" cy="18" r="1.8" />
                <circle cx="17.5" cy="18" r="1.8" />
            </>
        ),
        home: (
            <>
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v12h14V9" />
                <path d="M9 21v-7h6v7" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        map: (
            <>
                <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
                <path d="M9 3v15M15 6v15" />
            </>
        ),
        notes: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h8" />
            </>
        ),
        quote: (
            <>
                <path d="M4 4h16v16H4z" />
                <path d="M8 9h8M8 13h8M8 17h4" />
            </>
        ),
        receipt: (
            <>
                <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" />
                <path d="M8 8h8M8 12h8M8 16h4" />
            </>
        ),
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
            </>
        ),
        whatsapp: (
            <>
                <path d="M20 11.5a8.4 8.4 0 0 1-12.4 7.4L4 20l1.1-3.4A8.4 8.4 0 1 1 20 11.5Z" />
                <path d="M9 8.5c.5 2 2 3.5 4.5 4.5l1.2-1.2 2 1c-.2 1.5-1.2 2.2-2.5 2.2-3.5-.5-6.7-3.7-7.2-7.2 0-1.3.7-2.3 2.2-2.5l1 2z" />
            </>
        ),
    };

    return <svg {...common}>{paths[name] || paths.notes}</svg>;
}