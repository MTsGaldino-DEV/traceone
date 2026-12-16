/**
 * Reduz uma foto (câmera do celular passa fácil de 5 MB) para JPEG com no
 * máximo `maxLado` px no maior lado, antes de enviar ao Storage.
 */
export async function reduzirImagem(
  arquivo: File,
  maxLado = 1600,
  qualidade = 0.8
): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(arquivo);
  } catch {
    throw new Error(`Não foi possível ler "${arquivo.name}" como imagem. Use JPG, PNG ou WebP.`);
  }

  const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Este navegador não consegue processar a imagem.');
  }
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Falha ao comprimir a imagem.'))),
      'image/jpeg',
      qualidade
    );
  });
}
