<?php
/**
 * Modelo de configuração. Copie para config.php e preencha.
 * config.php está no .gitignore: NUNCA o envie para o repositório.
 *
 * Content API Key: Ghost Admin > Settings > Integrations >
 * Add custom integration > "Content API key".
 */

const GHOST_URL   = 'https://www.opiniaosocialista.com.br';
const CONTENT_KEY = 'COLE_AQUI_A_CONTENT_API_KEY';

// Hosts de onde o proxy aceita baixar imagens (evita virar proxy aberto)
const IMG_HOSTS = ['opiniaosocialista.com.br', 'www.opiniaosocialista.com.br', 'images.unsplash.com'];
