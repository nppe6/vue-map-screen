import * as d3 from 'd3'
import * as THREE from 'three'
import MapLabel from '@/components/BaseMap/MapLabel.vue'

const textureLoader = new THREE.TextureLoader()

const loadTexture = (filename: string, setup?: (texture: THREE.Texture) => void) => {
  const texture = textureLoader.load(new URL(`../assets/images/sc-datav/${filename}`, import.meta.url).href)
  setup?.(texture)
  return texture
}

export const useMap = () => {
  // 创建墨卡托投影函数，把 GeoJSON 经纬度 [longitude, latitude] 转换成 Three.js 平面坐标 [x, y]。
  const offsetXY = d3.geoMercator()
  const { container, loadCSS2DByVue, renderMixins, scene } = useThree()

  /** 创建地图文字标签 */
  const createLabel = (name: string, point: [number, number], depth: number) => {
    const label = loadCSS2DByVue(MapLabel, { name })
    const [x, y] = offsetXY(point) ?? [0, 0]

    label.position.set(x, -y, depth + 0.12)

    return label
  }

  /** 创建地图点位图标：四棱锥 + 底部小光圈 */
  const createIcon = (point: [number, number], depth: number) => {
    const [x, y] = offsetXY(point) ?? [0, 0]
    const group = new THREE.Group()
    const color = new THREE.Color(0x8fc2ff)

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.16, 4),
      new THREE.MeshBasicMaterial({
        blending: THREE.AdditiveBlending,
        color,
        side: THREE.DoubleSide,
        transparent: true,
      }),
    )
    cone.rotateX(-Math.PI * 0.5)
    cone.position.z = depth + 0.28

    const haloTexture = loadTexture('guangquan01.png')
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.36),
      new THREE.MeshBasicMaterial({
        alphaMap: haloTexture,
        blending: THREE.AdditiveBlending,
        color,
        depthTest: false,
        fog: false,
        opacity: 1,
        transparent: true,
      }),
    )
    halo.position.z = depth + 0.12

    group.position.set(x, -y, 0)
    group.add(cone, halo)

    let direction: 1 | -1 = 1
    // 每帧让锥体上下浮动、让底部光圈旋转，形成轻微科技感动态。
    renderMixins.value.push(() => {
      cone.rotation.y += 0.018
      halo.rotation.z += 0.035

      if (cone.position.z >= depth + 0.42) direction = -1
      if (cone.position.z <= depth + 0.18) direction = 1

      cone.position.z += direction * 0.004
    })

    return group
  }

  /** 根据一圈经纬度边界点创建拉伸后的 3D 地图面 */
  const createMesh = (data: Array<any>, color: string | number, depth: number) => {
    const shape = new THREE.Shape()

    data.forEach((item, idx) => {
      // 经纬度转换成平面坐标，同时把 y 取反匹配 Three.js 视角。
      const [x, y] = offsetXY(item) as [number, number]

      // 第一个点作为起点，后续点依次连成区域边界。
      if (idx === 0) shape.moveTo(x, -y)
      else shape.lineTo(x, -y)
    })

    const geometry = new THREE.ExtrudeGeometry(shape, {
      bevelEnabled: false,
      depth,
    })
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: 0x000000,
      metalness: 0.8,
      roughness: 0.45,
      side: THREE.DoubleSide,
      transparent: true,
    })

    return new THREE.Mesh(geometry, material)
  }

  /** 将边界坐标点转换成上下两条边界线 */
  const createLine = (data: Array<any>, depth: number) => {
    const points = data.map((item) => {
      const [x, y] = offsetXY(item) as [number, number]
      return new THREE.Vector3(x, -y, 0)
    })

    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
    const upLine = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0xffffff }))
    const downLine = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0xffffff }))

    downLine.position.z = -0.0001
    upLine.position.z = depth + 0.0001

    return [upLine, downLine]
  }

  /** 创建底部背景、高光、网格和旋转光圈 */
  const createBottom = (size: number) => {
    const group = new THREE.Group()
    const accent = new THREE.Color('#8fc2ff')

    const gaoguangTexture = loadTexture('gaoguang1.png', (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    })
    const gridTexture = loadTexture('grid.png', (texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(80, 80)
    })
    const gridAlphaTexture = loadTexture('gridBlack.png', (texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(80, 80)
    })
    const rotationBorder1Texture = loadTexture('rotationBorder1.png')
    const rotationBorder2Texture = loadTexture('rotationBorder2.png')
    const quanTexture = loadTexture('quan1.png')

    const createPlane = (
      planeSize: number,
      map: THREE.Texture,
      options: Partial<THREE.MeshBasicMaterialParameters> = {},
    ) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(planeSize, planeSize),
        new THREE.MeshBasicMaterial({
          blending: THREE.AdditiveBlending,
          color: accent,
          depthWrite: false,
          map,
          transparent: true,
          ...options,
        }),
      )

      return mesh
    }

    // 外层高光、旋转边框、网格和中心光圈，都是从 sc-datav 中迁移的通用装饰资源。
    const baseGlow = createPlane(size * 1.45, gaoguangTexture, { opacity: 0.85 })
    const rotatingBorder1 = createPlane(size * 1.16, rotationBorder1Texture, { opacity: 0.26 })
    const rotatingBorder2 = createPlane(size * 1.08, rotationBorder2Texture, { opacity: 0.45 })
    const grid = createPlane(size * 4, gridTexture, {
      alphaMap: gridAlphaTexture,
      opacity: 0.12,
    })
    const ring = createPlane(size * 1.3, quanTexture, { opacity: 0.75 })

    baseGlow.position.z = -0.1
    rotatingBorder1.position.z = -0.08
    rotatingBorder2.position.z = -0.07
    grid.position.z = -0.16
    ring.position.z = -0.06

    group.add(grid, baseGlow, ring, rotatingBorder1, rotatingBorder2)

    // 注册底部光圈旋转动画。
    renderMixins.value.push(() => {
      rotatingBorder1.rotation.z += 0.001
      rotatingBorder2.rotation.z -= 0.004
      ring.rotation.z += 0.002
    })

    return group
  }

  /** 将地图整体旋转成 2.5D 视角，并移动到场景中心 */
  const setCenter = (map: THREE.Object3D) => {
    map.rotation.x = -Math.PI / 2

    const box = new THREE.Box3().setFromObject(map)
    const center = box.getCenter(new THREE.Vector3())

    map.position.x -= center.x
    map.position.z -= center.z
  }

  /** 创建单个行政区的面和边界线 */
  const createRegion = (
    unit: THREE.Object3D,
    name: string,
    coordinate: Array<any>,
    color: string | number,
    depth: number,
  ) => {
    unit.name = name

    const mesh = createMesh(coordinate, color, depth)
    const line = createLine(coordinate, depth)

    unit.add(mesh, ...line)
  }

  const createMap = (data: AliyunGeoJSON) => {
    // 创建地图总容器。
    const map = new THREE.Object3D()
    const center = data.features[0]?.properties.centroid

    // 以第一个行政区的中心点作为投影中心。
    offsetXY.center(center ?? [0, 0]).translate([0, 0])

    // 遍历每个行政区，分别创建区块、边线、文字标签和点位图标。
    data.features.forEach((feature) => {
      const unit = new THREE.Object3D()
      const { centroid, center, name } = feature.properties
      const { coordinates, type } = feature.geometry
      // 拿到行政区中心点，如果没有则兜底到 [0, 0]。
      const point = centroid || center || [0, 0]
      // 随机生成一组科技蓝色，表示每个区块的颜色。
      const color = new THREE.Color(`hsl(
        ${Math.random() * 10 + 218},
        ${Math.random() * 12 + 50}%,
        ${Math.random() * 12 + 54}%)`).getHex()
      // 随机高度，让每个行政区产生一点落差。
      const depth = Math.random() * 0.3 + 0.3
      const label = createLabel(name, point, depth)
      const icon = createIcon(point, depth)

      coordinates.forEach((coordinate) => {
        if (type === 'MultiPolygon') {
          coordinate.forEach((item) => createRegion(unit, name, item, color, depth))
        } else {
          createRegion(unit, name, coordinate, color, depth)
        }
      })

      map.add(unit, label, icon)
    })

    // 根据地图包围盒计算底部装饰大小，再加入底部光圈和网格。
    const box = new THREE.Box3().setFromObject(map)
    const size = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) || 10
    map.add(createBottom(size))
    setCenter(map)

    return map
  }

  /** 请求地图 GeoJSON 数据并加入场景 */
  const getMapData = async () => {
    const data = await fetch('/geojson/areas_v3/bound/360000_full.json').then(
      (res) => res.json() as Promise<AliyunGeoJSON>,
    )

    const map = createMap(data)
    scene.value?.add(map)
  }

  /** 暴露给组件调用的地图初始化入口 */
  const bootstrap = async () => {
    await nextTick()
    await getMapData()
  }

  return {
    bootstrap,
    container,
  }
}
