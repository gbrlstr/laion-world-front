import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Group, AmbientLight, DirectionalLight, PointLight, HemisphereLight } from 'three'
import { usePlayersStore } from '@/stores/players'
import { watch } from 'vue'
import { gsap } from 'gsap'

export default class ThreePlayers {
  constructor() {
    this.object3D = new Group()
    this.loader = new GLTFLoader()

    this.playersGroup = new Group()
    this.object3D.add(this.playersGroup)

    this.lights = new Group()
    this.setupLights()
    this.object3D.add(this.lights)

    this._yOffset = -10
    this._yOffsetTarget = -10
    this.object3D.position.y = this._yOffset

    this.models = new Map()
    this.activeModel = null
    this.activeModelId = null

    this.playersStore = usePlayersStore()

    // Watch for player selection changes
    watch(
      () => this.playersStore.selectedPlayerId,
      (id) => {
        if (id) this.updatePlayer(id)
      },
      { immediate: true },
    )
  }

  setupLights() {
    // Professional Studio Lighting Setup
    // 1. Hemisphere Light: Natural environmental light
    const hemiLight = new HemisphereLight(0xffffff, 0x444444, 2.0)
    this.lights.add(hemiLight)

    // 2. Key Light: Main frontal light
    const keyLight = new DirectionalLight(0xffffff, 3.0)
    keyLight.position.set(2, 5, 5)
    this.lights.add(keyLight)

    // 3. Fill Light: Softens shadows from the side
    const fillLight = new PointLight(0xffffff, 2.0)
    fillLight.position.set(-5, 2, 5)
    this.lights.add(fillLight)

    // 4. Rim Light: Highlights edges from behind
    const rimLight = new DirectionalLight(0xffffff, 2.5)
    rimLight.position.set(-2, 3, -5)
    this.lights.add(rimLight)
  }

  async updatePlayer(id) {
    if (this.activeModelId === id) return

    const player = this.playersStore.allPlayers.find((p) => p.id === id)
    if (!player) return

    let modelUrl
    modelUrl = new URL(`../../assets/modelos/${player.model}`, import.meta.url).href

    if (this.models.has(id)) {
      this.showPlayer(id)
    } else {
      await this.loadPlayer(id, modelUrl)
    }
  }

  async loadPlayer(id, url) {
    try {
      console.log(`[ThreePlayers] Loading model for ${id} from ${url}`)
      const gltf = await this.loader.loadAsync(url)
      console.log(`[ThreePlayers] Model loaded: ${id}`)
      const model = gltf.scene

      // Adjust model: center it and scale it
      model.scale.setScalar(2.7)
      model.position.set(0, 0, 0)

      this.models.set(id, model)
      this.showPlayer(id)
    } catch (err) {
      console.error(`[ThreePlayers] Failed to load player ${id}:`, err)
    }
  }

  showPlayer(id) {
    const model = this.models.get(id)
    if (!model) {
      console.warn(`[ThreePlayers] No model found for ${id}`)
      return
    }

    if (this.activeModel) {
      this.playersGroup.remove(this.activeModel)
    }

    this.activeModel = model
    this.activeModelId = id
    this.playersGroup.add(model)

    // Rise up effect
    model.position.y = -2.0 // Start below
    gsap.to(model.position, {
      y: 1.0, // Final position (centered)
      duration: 0.8,
      ease: 'power2.out',
    })

    // Ajuste a rotação inicial aqui!
    // Como o modelo vem "de lado" no arquivo .glb original, aplicamos um ângulo para ele iniciar de frente.
    // Tente valores como -Math.PI / 4, -Math.PI / 6, ou -0.8 etc para achar o centro exato do rosto.
    this.activeModel.rotation.set(0, -1.5, 0)
  }

  ascend() {
    gsap.killTweensOf(this.object3D.position)
    gsap.to(this.object3D.position, {
      y: 0,
      duration: 1.5,
      ease: 'power2.out',
      delay: 0.2,
    })
  }

  descend() {
    gsap.killTweensOf(this.object3D.position)
    gsap.to(this.object3D.position, {
      y: -10,
      duration: 1,
      ease: 'power2.in',
    })
  }

  update(delta) {
    // O modelo fica parado, a câmera é quem vai girar em volta dele ao arrastar!
  }

  dispose() {
    this.models.forEach((model) => {
      model.traverse((node) => {
        if (node.isMesh) {
          node.geometry.dispose()
          if (node.material.isMaterial) {
            node.material.dispose()
          } else if (Array.isArray(node.material)) {
            node.material.forEach((m) => m.dispose())
          }
        }
      })
    })
  }
}
