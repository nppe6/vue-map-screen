import autofit from 'autofit.js'

/** 初始化分辨率插件 */
export function setupAutofit(el = '#screen-root') {
  const screenSize = {
    big: [2560, 1440],
    normal: [1920, 1080],
    small: [1280, 720],
  }.normal

  autofit.init({
    el,
    dw: screenSize[0],
    dh: screenSize[1],
    resize: true,
  })
}

/** 关闭分辨率插件 */
export function teardownAutofit() {
  autofit.off()
}
