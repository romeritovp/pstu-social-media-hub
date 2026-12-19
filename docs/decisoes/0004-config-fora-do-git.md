# 0004 — Repositório público, segredos em config.php

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
O repositório é público. A Content API Key do Ghost estava escrita no `proxy.php`.

## Decisão
Configuração em `config.php`, que está no `.gitignore`. O repositório traz `config.example.php` como modelo. O proxy recusa funcionar sem o `config.php`.

## Consequências
- Cada ambiente (local, servidor) tem o próprio `config.php`, criado à mão.
- A Content API Key só dá leitura de conteúdo público, então o risco de vazamento é baixo, mas a regra vale para qualquer segredo futuro.
