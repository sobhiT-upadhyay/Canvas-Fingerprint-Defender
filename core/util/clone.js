export const cloneCanvas = (canvas) => {

    const cloned = document.createElement('canvas')

    cloned.width = canvas.width
    cloned.height = canvas.height

    const ctx = cloned.getContext('2d')

    ctx.drawImage(canvas, 0, 0)

    return cloned
}