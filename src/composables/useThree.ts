import type { GLTF, TransformControls } from 'three/examples/jsm/Addons.js'
import { isFunction } from 'lodash-es'
import * as THREE from 'three'
import { CSS2DObject, CSS2DRenderer, DRACOLoader, GLTFLoader, OrbitControls } from 'three/examples/jsm/Addons.js'
import TWEEN from 'three/examples/jsm/libs/tween.module.js'
import { createVNode, render } from 'vue'

// 基础配置，集中放置相机位置和模型解码器路径，方便快速调整。
const CONFIG = {
  CAMERA_POSITION: [0, 18, 16],
  DECODER_PATH: `${import.meta.env.VITE_API_DOMAIN}/js/draco/gltf/`,
} as const

export const useThree = () => {
  // 挂载容器
  const container = ref<HTMLElement>()
  // 场景
  const scene = shallowRef<THREE.Scene>()
  // 相机
  const camera = shallowRef<THREE.PerspectiveCamera>()
  // WebGL 渲染器
  const renderer = shallowRef<THREE.WebGLRenderer>()
  // CSS2D 渲染器，用来渲染 DOM 标签
  const cssRenderer = shallowRef<CSS2DRenderer>()
  // 轨道控制器，控制相机旋转、缩放、拖拽
  const controls = shallowRef<OrbitControls>()
  // 变换控制器，后续需要拖拽模型时可以启用
  const _tcontrol = shallowRef<TransformControls>()
  // 每帧渲染前执行的扩展动画，例如光圈旋转、锥体浮动
  const renderMixins = shallowRef<Array<() => void>>([])
  let animationFrameId = 0
  let isAnimating = false

  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath(CONFIG.DECODER_PATH)
  dracoLoader.setDecoderConfig({ type: 'js' })

  /** 创建场景 */
  const bootstrapScene = () => {
    scene.value = new THREE.Scene()
  }

  /** 创建相机 */
  const bootstrapCamera = () => {
    const { clientWidth, clientHeight } = container.value!

    camera.value = new THREE.PerspectiveCamera(45, clientWidth / clientHeight, 0.1, 10000)
    camera.value.position.set(...CONFIG.CAMERA_POSITION)
  }

  /** 创建 WebGL 渲染器和 CSS2D 渲染器 */
  const bootstrapRenderer = () => {
    const { clientWidth, clientHeight } = container.value!

    renderer.value = new THREE.WebGLRenderer({
      // 背景透明，方便叠在页面背景上
      alpha: true,
      // 开启抗锯齿，让地图边缘更平滑
      antialias: true,
    })
    // 关闭实时阴影，性能更好
    renderer.value.shadowMap.enabled = false
    renderer.value.setSize(clientWidth, clientHeight)
    // 允许使用裁剪平面，后续做模型裁剪时需要
    renderer.value.localClippingEnabled = true
    // 设置透明背景的透明度
    renderer.value.setClearAlpha(0.5)
    // 给 canvas 加 class，方便样式控制
    renderer.value.domElement.className = 'webgl-renderer'
    container.value!.appendChild(renderer.value.domElement)

    // CSS2DRenderer 负责把 Vue/DOM 标签投影到 3D 场景坐标上
    cssRenderer.value = new CSS2DRenderer()
    cssRenderer.value.setSize(clientWidth, clientHeight)
    cssRenderer.value.domElement.className = 'css2d-renderer'
    cssRenderer.value.domElement.style.position = 'absolute'
    cssRenderer.value.domElement.style.top = '0px'
    cssRenderer.value.domElement.style.pointerEvents = 'none'
    container.value!.appendChild(cssRenderer.value.domElement)
  }

  /** 创建轨道控制器 */
  const bootstrapControls = () => {
    controls.value = new OrbitControls(camera.value!, renderer.value!.domElement)
    controls.value.enableDamping = true
    controls.value.dampingFactor = 0.05
    controls.value.update()
  }

  /** 创建灯光 */
  const bootstrapLights = () => {
    // 环境光，让整体模型都能被照亮
    const ambientLight = new THREE.AmbientLight(0xd4e7fd, 4)
    scene.value!.add(ambientLight)

    // 四个方向的平行光，模拟四周打光，让地图立体面更清楚
    const directionalLight = new THREE.DirectionalLight(0xe8eaeb, 0.2)
    directionalLight.position.set(0, 10, 5)

    const directionalLight2 = directionalLight.clone()
    directionalLight2.position.set(0, 10, -5)
    const directionalLight3 = directionalLight.clone()
    directionalLight3.position.set(5, 10, 0)
    const directionalLight4 = directionalLight.clone()
    directionalLight4.position.set(-5, 10, 0)

    scene.value!.add(directionalLight, directionalLight2, directionalLight3, directionalLight4)
  }

  /** 监听窗口尺寸变化，重新设置渲染器和相机比例 */
  const onWindowResize = () => {
    const handleResize = () => {
      const { clientWidth, clientHeight } = container.value!
      camera.value!.aspect = clientWidth / clientHeight
      camera.value!.updateProjectionMatrix()
      renderer.value!.setSize(clientWidth, clientHeight)
      cssRenderer.value!.setSize(clientWidth, clientHeight)
      controls.value!.update()
    }

    window.addEventListener('resize', handleResize)
    onUnmounted(() => {
      window.removeEventListener('resize', handleResize)
    })
  }

  /** 渲染循环 */
  const onAnimate = () => {
    if (!isAnimating) return

    controls.value!.update()
    // 执行外部注册的每帧动画
    renderMixins.value.forEach((mixin) => mixin())
    renderer.value!.render(scene.value!, camera.value!)
    cssRenderer.value!.render(scene.value!, camera.value!)
    TWEEN.update()
    animationFrameId = requestAnimationFrame(onAnimate)
  }

  /** 启动渲染循环 */
  const startAnimate = () => {
    if (isAnimating) return

    isAnimating = true
    animationFrameId = requestAnimationFrame(onAnimate)
  }

  /** 停止渲染循环 */
  const stopAnimate = () => {
    isAnimating = false
    cancelAnimationFrame(animationFrameId)
  }

  /** 加载 GLTF / GLB 模型 */
  const loadGltf = (url: string): Promise<GLTF> => {
    const loader = new GLTFLoader()
    loader.setDRACOLoader(dracoLoader)

    return new Promise<GLTF>((resolve) => {
      loader.load(url, (object: GLTF) => resolve(object))
    })
  }

  /**
   * 通过 Vue 组件创建 CSS2DObject
   * 适合地图标签、设备标签、告警气泡、悬浮信息等 DOM 内容。
   */
  const loadCSS2DByVue = (component: any, props: Record<string, any>) => {
    const newComponent = defineComponent({
      render: () => h(component, props),
    })
    const instance = createVNode(newComponent)

    render(instance, document.createElement('div'))

    return new CSS2DObject(instance.el as HTMLElement)
  }

  /**
   * Tween 过渡动画
   * 相机移动、模型位移、材质变化等都可以复用这个 API。
   */
  const transitionAnimation = (props: {
    from: Record<string, any>
    to: Record<string, any>
    duration: number
    easing?: any
    onUpdate?: (params: Record<string, any>) => void
    onComplete?: (params: Record<string, any>) => void
  }) => {
    const { from, to, duration, easing = TWEEN.Easing.Quadratic.Out, onUpdate, onComplete } = props
    return new TWEEN.Tween(from)
      .to(to, duration)
      .easing(easing)
      .onUpdate((object: any) => isFunction(onUpdate) && onUpdate(object))
      .onComplete((object: any) => isFunction(onComplete) && onComplete(object))
  }

  /**
   * 模型点击拾取
   * 将鼠标位置转换成标准设备坐标，再用射线检测命中的模型。
   */
  const addModelPick = (
    object: THREE.Object3D,
    callback: (intersects: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>[] | []) => void,
  ) => {
    const handler = (event: MouseEvent) => {
      const el = container.value as HTMLElement
      const rect = el.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, camera.value!)
      callback(raycaster.intersectObject(object, true))
    }

    document.addEventListener('click', handler)
    onUnmounted(() => document.removeEventListener('click', handler))
  }

  /**
   * 模型悬浮拾取
   * 逻辑和点击拾取一致，只是监听 mousemove，适合 hover 高亮和提示。
   */
  const addModelHoverPick = (
    object: THREE.Object3D,
    callback: (intersects: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>[] | []) => void,
  ) => {
    const handler = (event: MouseEvent) => {
      const el = container.value as HTMLElement
      const rect = el.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, camera.value!)
      callback(raycaster.intersectObject(object, true))
    }

    document.addEventListener('mousemove', handler)
    onUnmounted(() => document.removeEventListener('mousemove', handler))
  }

  /** 初始化 Three 基础能力 */
  const bootstrap = () => {
    bootstrapScene()
    bootstrapCamera()
    bootstrapRenderer()
    bootstrapControls()
    bootstrapLights()
    startAnimate()
    onWindowResize()
  }

  nextTick(() => {
    bootstrap()
  })

  onUnmounted(() => {
    stopAnimate()
  })

  return {
    container,
    scene,
    camera,
    renderer,
    cssRenderer,
    controls,
    renderMixins,
    loadGltf,
    loadCSS2DByVue,
    transitionAnimation,
    addModelPick,
    addModelHoverPick,
  }
}
