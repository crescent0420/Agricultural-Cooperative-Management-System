const SIDE = 256 // pixels: sharp in every place it is shown, and only about 15 KB

/**
 * Turns any picture the browser can open into a small square JPEG: the middle of the picture, without the hidden
 * details a camera adds (such as the place where it was taken). Fails when the file is not a picture.
 * @param {File} file
 * @returns {Promise<Blob>}
 */
export async function squarePicture(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = SIDE
    canvas.height = SIDE
    const context = canvas.getContext('2d')
    // JPEG has no transparency; without this, see-through parts would turn black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, SIDE, SIDE)
    context.imageSmoothingQuality = 'high'
    const left = (image.naturalWidth - side) / 2
    const top = (image.naturalHeight - side) / 2
    context.drawImage(image, left, top, side, side, 0, 0, SIDE, SIDE)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('The browser could not make the picture.')
    return blob
  } finally {
    URL.revokeObjectURL(url)
  }
}
