#!/usr/bin/env python3
"""Põe ?v=<impressão do conteúdo> em todo CSS e JS local chamado pelas páginas.

O GitHub Pages deixa os arquivos no cache do navegador por 10 minutos. Com a
versão no endereço, quando a página nova chega ela já puxa o CSS e o JS novos
(sem misturar página nova com estilo velho). Rodar antes de cada commit que
mexe em CSS ou JS:  python3 scripts/versao.py
"""
import hashlib, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = re.compile(r'((?:href|src)=")([^"#?]+\.(?:css|js))(?:\?v=[0-9a-f]*)?(")')


def impressao(caminho, memo={}):
    if caminho not in memo:
        with open(caminho, "rb") as f:
            memo[caminho] = hashlib.sha256(f.read()).hexdigest()[:8]
    return memo[caminho]


def main():
    htmls = subprocess.run(["git", "ls-files", "*.html"], cwd=RAIZ, capture_output=True, text=True, check=True).stdout.split()
    mudou = 0
    for rel in htmls:
        arq = os.path.join(RAIZ, rel)
        texto = open(arq, encoding="utf-8").read()

        def troca(m):
            alvo = m.group(2)
            if "://" in alvo or alvo.startswith("//"):
                return m.group(0)
            base = RAIZ if alvo.startswith("/") else os.path.dirname(arq)
            caminho = os.path.normpath(os.path.join(base, alvo.lstrip("/")))
            if not os.path.isfile(caminho):
                print("não achei", alvo, "em", rel, file=sys.stderr)
                return m.group(0)
            return m.group(1) + alvo + "?v=" + impressao(caminho) + m.group(3)

        novo = REF.sub(troca, texto)
        if novo != texto:
            open(arq, "w", encoding="utf-8").write(novo)
            mudou += 1
    print(mudou, "páginas atualizadas")


if __name__ == "__main__":
    main()
