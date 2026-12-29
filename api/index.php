<?php

// Ensure writable /tmp directories exist on Vercel's read-only serverless filesystem
foreach ([
    '/tmp/views',
    '/tmp/cache',
    '/tmp/dompdf',
] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0777, true);
    }
}

require __DIR__.'/../public/index.php';
