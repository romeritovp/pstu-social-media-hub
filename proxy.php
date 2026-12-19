<?php
/**
 * Proxy do Gerador de Stories — Opinião Socialista
 *
 * Duas funções:
 *   proxy.php?action=posts&page=1&q=termo&tag=slug  -> lista matérias (Ghost Content API)
 *   proxy.php?action=img&url=https://...            -> devolve a imagem (evita bloqueio de CORS no canvas)
 *
 * A configuração (GHOST_URL, CONTENT_KEY, IMG_HOSTS) fica em config.php,
 * fora do git. Modelo em config.example.php.
 */

if (!is_file(__DIR__ . '/config.php')) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Falta o config.php: copie config.example.php e preencha a chave'], JSON_UNESCAPED_UNICODE);
    exit;
}
require __DIR__ . '/config.php';

const TIMEOUT = 15;

function fail(int $code, string $msg): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

function http_get(string $url, array $headers = []): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
        CURLOPT_TIMEOUT        => TIMEOUT,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_USERAGENT      => 'GeradorStoriesOS/1.0',
    ]);
    $body = curl_exec($ch);
    $info = curl_getinfo($ch);
    $err  = curl_error($ch);
    curl_close($ch);
    return [$body, $info, $err];
}

$action = $_GET['action'] ?? '';

if ($action === 'posts') {
    if (CONTENT_KEY === 'COLE_AQUI_A_CONTENT_API_KEY') {
        fail(500, 'Configure a CONTENT_KEY no proxy.php');
    }
    $page  = max(1, (int)($_GET['page'] ?? 1));
    $q     = trim((string)($_GET['q'] ?? ''));
    $tag   = preg_replace('/[^a-z0-9\-]/', '', strtolower((string)($_GET['tag'] ?? '')));

    $filters = [];
    if ($q !== '') {
        // NQL "contém" — escapa aspas simples
        $filters[] = "title:~'" . str_replace("'", "\\'", mb_substr($q, 0, 80)) . "'";
    }
    if ($tag !== '') {
        $filters[] = 'tag:' . $tag;
    }

    $params = [
        'key'     => CONTENT_KEY,
        'limit'   => 18,
        'page'    => $page,
        'include' => 'tags,authors',
        'fields'  => 'id,title,slug,url,feature_image,feature_image_caption,custom_excerpt,excerpt,published_at,reading_time',
        'order'   => 'published_at desc',
    ];
    if ($filters) {
        $params['filter'] = implode('+', $filters);
    }

    $url = GHOST_URL . '/ghost/api/content/posts/?' . http_build_query($params);
    [$body, $info, $err] = http_get($url, ['Accept-Version: v5.0']);

    if ($body === false) fail(502, 'Falha ao contatar o Ghost: ' . $err);
    if ($info['http_code'] >= 400) fail($info['http_code'], 'Ghost respondeu ' . $info['http_code'] . ': ' . mb_substr($body, 0, 300));

    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: public, max-age=120');
    echo $body;
    exit;
}

if ($action === 'img') {
    $url   = (string)($_GET['url'] ?? '');
    $parts = parse_url($url);
    if (!$parts || ($parts['scheme'] ?? '') !== 'https' || empty($parts['host'])) {
        fail(400, 'URL de imagem inválida');
    }
    $host = strtolower($parts['host']);
    $ok = false;
    foreach (IMG_HOSTS as $h) {
        if ($host === $h || str_ends_with($host, '.' . $h)) { $ok = true; break; }
    }
    if (!$ok) fail(403, 'Host de imagem não permitido: ' . $host);

    [$body, $info, $err] = http_get($url);
    if ($body === false || $info['http_code'] >= 400) fail(502, 'Não consegui baixar a imagem');

    $type = (string)($info['content_type'] ?? '');
    if (!preg_match('#^image/(jpeg|png|webp|gif)#i', $type)) fail(415, 'O arquivo não é uma imagem suportada');

    header('Content-Type: ' . $type);
    header('Cache-Control: public, max-age=86400');
    echo $body;
    exit;
}

fail(400, 'Ação desconhecida. Use action=posts ou action=img');