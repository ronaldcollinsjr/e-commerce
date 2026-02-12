/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./public/index.html"
    ],
    theme: {
        extend: {
            fontFamily: {
                'syne': ['Syne', 'sans-serif'],
                'space': ['Space Grotesk', 'sans-serif'],
            },
            borderRadius: {
                lg: '0px',
                md: '0px',
                sm: '0px',
                DEFAULT: '0px',
            },
            colors: {
                background: '#FFFFFF',
                foreground: '#000000',
                card: {
                    DEFAULT: '#FFFFFF',
                    foreground: '#000000'
                },
                popover: {
                    DEFAULT: '#FFFFFF',
                    foreground: '#000000'
                },
                primary: {
                    DEFAULT: '#FF0080',
                    foreground: '#FFFFFF'
                },
                secondary: {
                    DEFAULT: '#CCFF00',
                    foreground: '#000000'
                },
                accent: {
                    DEFAULT: '#00FFFF',
                    foreground: '#000000'
                },
                muted: {
                    DEFAULT: '#F3F4F6',
                    foreground: '#6B7280'
                },
                destructive: {
                    DEFAULT: '#FF0000',
                    foreground: '#FFFFFF'
                },
                border: '#000000',
                input: '#FFFFFF',
                ring: '#000000',
            },
            boxShadow: {
                'brutal': '4px 4px 0px 0px rgba(0,0,0,1)',
                'brutal-sm': '2px 2px 0px 0px rgba(0,0,0,1)',
                'brutal-lg': '8px 8px 0px 0px rgba(0,0,0,1)',
            },
            keyframes: {
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' }
                },
                'marquee': {
                    '0%': { transform: 'translateX(0%)' },
                    '100%': { transform: 'translateX(-100%)' }
                }
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                'marquee': 'marquee 20s linear infinite'
            }
        }
    },
    plugins: [require("tailwindcss-animate")],
};
