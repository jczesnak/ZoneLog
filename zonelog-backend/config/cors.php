<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => ['*'], // Możesz tu wpisać 'http://localhost:4200', ale '*' jest bezpieczniejsza na start.

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'], // <--- TO JEST NAJWAŻNIEJSZE! Gwiazdka pozwala na Authorization.

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true, // Zmień na true, to często pomaga przy problemach lokalnych.

];