import apiClient from "./api";

function getFilenameFromDisposition(header) {
  if (!header) return null;

  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const match = header.match(/filename="?([^"]+)"?/i);
  return match?.[1] ?? null;
}

export async function downloadApiFile(path, { params, fallbackFilename }) {
  const response = await apiClient.get(path, {
    params,
    responseType: "blob",
  });

  const filename =
    getFilenameFromDisposition(response.headers["content-disposition"]) ??
    fallbackFilename;

  const blob = new Blob([response.data], {
    type: response.headers["content-type"] || "application/octet-stream",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);

  return filename;
}
