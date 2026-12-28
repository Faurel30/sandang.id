import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{js,jsx}',
    ],

    theme: {
        extend: {
            colors: {
                cream: {
                    50: '#FBF7F2',
                    100: '#F5ECE1',
                    200: '#EADBC8',
                },
                sand: {
                    400: '#C9A27E',
                },
                caramel: {
                    500: '#A9714B',
                },
                soga: {
                    600: '#8B5A3C',
                    800: '#5C3A26',
                },
                espresso: {
                    900: '#2E1D14',
                },
                terracotta: {
                    500: '#C2410C',
                },
                gold: {
                    500: '#C8963E',
                },
                ink: {
                    primary: '#2E1D14',
                    secondary: '#6B5444',
                    muted: '#755E4E',
                },
            },
            fontFamily: {
                display: ['"Cormorant Garamond"', ...defaultTheme.fontFamily.serif],
                sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
                script: ['"Playfair Display"', 'serif'],
            },
            boxShadow: {
                card: '0 2px 12px rgba(92,58,38,0.08)',
                lift: '0 12px 28px rgba(92,58,38,0.16)',
            },
            transitionTimingFunction: {
                smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
        },
    },

    plugins: [forms],
};