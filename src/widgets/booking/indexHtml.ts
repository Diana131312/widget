/** Vite помечает подгрузку скрипта как CORS. На iPhone без заголовка сервера такая подгрузка срывает запуск. */
export function stripRuntimeCrossOrigin(code: string): string {
  return code.replace(/[A-Za-z$_][\w$]*\.crossOrigin\s*=\s*""\s*[,;]?/g, "");
}

/** Свой домен не нуждается в CORS-режиме. На iPhone он ломает повторную загрузку модуля. */
export function stripSameOriginCrossorigin(html: string): string {
  return html.replace(/<(script|link)\b[^>]*>/gi, (tag) =>
    tag.replace(/\s+crossorigin(?:="[^"]*")?/gi, "")
  );
}

/** Готовый index.html без crossorigin. Имя скрипта задаёт сборка: index-<hash>.js. */
export function prepareBookingIndexHtml(html: string): string {
  return stripSameOriginCrossorigin(html);
}
