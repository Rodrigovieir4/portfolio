"use client"

import { Environment, Lightformer } from "@react-three/drei"
import {
  type ThreeElement,
  type ThreeEvent,
  Canvas,
  extend,
  useFrame,
  useThree,
} from "@react-three/fiber"
import {
  type RapierRigidBody,
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier"
import { MeshLineGeometry, MeshLineMaterial } from "meshline"
import {
  type RefObject,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import * as THREE from "three"

import { corDoToken, useFontesProntas } from "./cena"
import {
  type TextosCracha,
  estampaDoCordao,
  frenteDoCracha,
  versoDoCracha,
} from "./cracha-texturas"

/*
 * Cena do CTA 5: o crachá pendurado num cordão vinho, com física (rapier).
 * Dá para puxar e soltar; ele balança e volta a encarar a tela.
 */

extend({ MeshLineGeometry })

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: ThreeElement<typeof MeshLineGeometry>
  }
}

const LARGURA = 1.6
const ALTURA = 2.25
const ESPESSURA = 0.03
const SEGMENTO = {
  angularDamping: 4,
  canSleep: true,
  colliders: false,
  linearDamping: 4,
} as const

const useCorpo = () =>
  useRef<RapierRigidBody>(null) as RefObject<RapierRigidBody>

function retangulo() {
  const [x, y, r] = [-LARGURA / 2, -ALTURA / 2, 0.1]
  const forma = new THREE.Shape()
  forma.moveTo(x + r, y)
  forma.lineTo(x + LARGURA - r, y)
  forma.quadraticCurveTo(x + LARGURA, y, x + LARGURA, y + r)
  forma.lineTo(x + LARGURA, y + ALTURA - r)
  forma.quadraticCurveTo(x + LARGURA, y + ALTURA, x + LARGURA - r, y + ALTURA)
  forma.lineTo(x + r, y + ALTURA)
  forma.quadraticCurveTo(x, y + ALTURA, x, y + ALTURA - r)
  forma.lineTo(x, y + r)
  forma.quadraticCurveTo(x, y, x + r, y)
  return forma
}

/** O corpo do cartão e a face (com UV de 0 a 1, para a arte caber). */
function geometrias() {
  const forma = retangulo()
  const corpo = new THREE.ExtrudeGeometry(forma, {
    bevelEnabled: false,
    curveSegments: 8,
    depth: ESPESSURA,
  })
  corpo.translate(0, 0, -ESPESSURA / 2)
  const face = new THREE.ShapeGeometry(forma, 8)
  const pos = face.attributes.position
  const uv = face.attributes.uv
  if (pos && uv) {
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / LARGURA + 0.5, pos.getY(i) / ALTURA + 0.5)
    }
  }
  return { corpo, face }
}

function Cartao({ textos }: { textos: TextosCracha }) {
  const { corpo, face } = useMemo(() => geometrias(), [])
  const artes = useMemo(
    () => ({ frente: frenteDoCracha(textos), verso: versoDoCracha() }),
    [textos],
  )
  const [cor, metal] = useMemo(
    () => [corDoToken("card"), corDoToken("foreground")],
    [],
  )
  useEffect(
    () => () => {
      artes.frente.dispose()
      artes.verso.dispose()
    },
    [artes],
  )
  const verniz = { clearcoat: 1, clearcoatRoughness: 0.18, roughness: 0.55 }
  return (
    <>
      <mesh geometry={corpo}>
        <meshPhysicalMaterial color={cor} {...verniz} />
      </mesh>
      <mesh geometry={face} position-z={ESPESSURA / 2 + 0.001}>
        <meshPhysicalMaterial map={artes.frente} {...verniz} />
      </mesh>
      <mesh
        geometry={face}
        position-z={-ESPESSURA / 2 - 0.001}
        rotation-y={Math.PI}
      >
        <meshPhysicalMaterial map={artes.verso} {...verniz} />
      </mesh>
      <mesh position-y={ALTURA / 2 + 0.06} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.09, 0.022, 16, 32]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.22} />
      </mesh>
    </>
  )
}

type Captura = { setPointerCapture(id: number): void } & {
  releasePointerCapture(id: number): void
}

/** Puxar o cartão: guarda onde a mão pegou, em relação ao centro dele. */
function usePuxar(cartao: RefObject<RapierRigidBody>) {
  const [pega, setPega] = useState<null | THREE.Vector3>(null)
  const [emCima, setEmCima] = useState(false)
  useEffect(() => {
    const mao = pega ? "grabbing" : "grab"
    document.body.style.cursor = pega || emCima ? mao : ""
    return () => {
      document.body.style.cursor = ""
    }
  }, [pega, emCima])
  const eventos = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      ;(e.target as unknown as Captura).setPointerCapture(e.pointerId)
      const centro = new THREE.Vector3().copy(cartao.current.translation())
      setPega(new THREE.Vector3().copy(e.point).sub(centro))
    },
    onPointerOut: () => setEmCima(false),
    onPointerOver: () => setEmCima(true),
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      ;(e.target as unknown as Captura).releasePointerCapture(e.pointerId)
      setPega(null)
    },
  }
  return { eventos, pega }
}

const ALVO = new THREE.Vector3()
const DIRECAO = new THREE.Vector3()
const PONTO = new THREE.Vector3()

/** Leva o cartão até o ponteiro, no plano z = 0. */
function seguirPonteiro(
  estado: { camera: THREE.Camera; pointer: THREE.Vector2 },
  [cartao, pega]: [RapierRigidBody, THREE.Vector3],
) {
  ALVO.set(estado.pointer.x, estado.pointer.y, 0.5).unproject(estado.camera)
  DIRECAO.copy(ALVO).sub(estado.camera.position).normalize()
  ALVO.add(DIRECAO.multiplyScalar(estado.camera.position.length()))
  cartao.setNextKinematicTranslation({
    x: ALVO.x - pega.x,
    y: ALVO.y - pega.y,
    z: ALVO.z - pega.z,
  })
}

/** Suaviza os elos do meio, para a faixa não tremer em queda rápida. */
function suavizar(
  [atual, corpo]: [THREE.Vector3, RapierRigidBody],
  delta: number,
) {
  PONTO.copy(corpo.translation())
  const distancia = Math.max(0.1, Math.min(1, atual.distanceTo(PONTO)))
  return atual.lerp(PONTO, delta * distancia * 50)
}

type Corpos = [
  RefObject<RapierRigidBody>,
  RefObject<RapierRigidBody>,
  RefObject<RapierRigidBody>,
  RefObject<RapierRigidBody>,
  RefObject<RapierRigidBody>,
]

/** As juntas do cordão e o passo de cada quadro (arrastar e a faixa). */
function useFisica(
  [fixo, elo1, elo2, elo3, cartao]: Corpos,
  pega: null | THREE.Vector3,
) {
  const faixa = useRef<THREE.Mesh<MeshLineGeometry, MeshLineMaterial>>(null)
  const [curva] = useState(() => {
    const pontos = Array.from({ length: 4 }, () => new THREE.Vector3())
    return new THREE.CatmullRomCurve3(pontos, false, "chordal")
  })
  const [suaves] = useState(() => [new THREE.Vector3(), new THREE.Vector3()])
  useRopeJoint(fixo, elo1, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(elo1, elo2, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(elo2, elo3, [[0, 0, 0], [0, 0, 0], 1])
  useSphericalJoint(elo3, cartao, [
    [0, 0, 0],
    [0, ALTURA / 2 + 0.12, 0],
  ])
  useFrame((estado, delta) => {
    const corpos = [fixo, elo1, elo2, elo3, cartao].map((r) => r.current)
    const [f, e1, e2, e3, c] = corpos
    if (!f || !e1 || !e2 || !e3 || !c || !faixa.current) return
    if (pega) {
      for (const corpo of corpos) corpo?.wakeUp()
      seguirPonteiro(estado, [c, pega])
    }
    const [s1, s2] = suaves as [THREE.Vector3, THREE.Vector3]
    curva.points[0]?.copy(e3.translation())
    curva.points[1]?.copy(suavizar([s2, e2], delta))
    curva.points[2]?.copy(suavizar([s1, e1], delta))
    curva.points[3]?.copy(f.translation())
    faixa.current.geometry.setPoints(curva.getPoints(32))
    // Puxa a rotação de volta para o cartão encarar a tela.
    const giro = c.angvel()
    c.setAngvel(
      { x: giro.x, y: giro.y - c.rotation().y * 0.25, z: giro.z },
      true,
    )
  })
  return faixa
}

/** O material da faixa, com a estampa repetida; refeito se a tela muda. */
function useMaterialDaFaixa() {
  const { size } = useThree()
  const material = useMemo(() => {
    const novo = new MeshLineMaterial({
      color: "white",
      lineWidth: 0.9,
      map: estampaDoCordao(),
      repeat: new THREE.Vector2(-3, 1),
      resolution: new THREE.Vector2(size.width, size.height),
      useMap: 1,
    })
    novo.depthTest = false
    return novo
  }, [size.width, size.height])
  useEffect(
    () => () => {
      material.map.dispose()
      material.dispose()
    },
    [material],
  )
  return material
}

function Cordao({ textos }: { textos: TextosCracha }) {
  const corpos: Corpos = [
    useCorpo(),
    useCorpo(),
    useCorpo(),
    useCorpo(),
    useCorpo(),
  ]
  const [fixo, elo1, elo2, elo3, cartao] = corpos
  const material = useMaterialDaFaixa()
  const { eventos, pega } = usePuxar(cartao)
  const faixa = useFisica(corpos, pega)
  return (
    <>
      <group position={[0, 3.6, 0]}>
        <RigidBody ref={fixo} {...SEGMENTO} type="fixed" />
        {[elo1, elo2, elo3].map((elo, i) => (
          <RigidBody
            key={i}
            ref={elo}
            position={[0.5 * (i + 1), 0, 0]}
            {...SEGMENTO}
          >
            <BallCollider args={[0.1]} />
          </RigidBody>
        ))}
        <RigidBody
          ref={cartao}
          position={[2, 0, 0]}
          {...SEGMENTO}
          type={pega ? "kinematicPosition" : "dynamic"}
        >
          <CuboidCollider args={[LARGURA / 2, ALTURA / 2, ESPESSURA]} />
          <group {...eventos}>
            <Cartao textos={textos} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={faixa} material={material}>
        <meshLineGeometry />
      </mesh>
    </>
  )
}

function Luzes() {
  const vinho = useMemo(() => corDoToken("vinho-claro"), [])
  return (
    <Environment blur={0.8} resolution={256}>
      <Lightformer
        intensity={2}
        position={[0, -1, 5]}
        rotation-z={Math.PI / 3}
        scale={[100, 0.1, 1]}
      />
      <Lightformer
        intensity={3}
        position={[1, 1, 1]}
        rotation-z={Math.PI / 3}
        scale={[100, 0.1, 1]}
      />
      <Lightformer
        color={vinho}
        intensity={6}
        position={[-10, 0, 14]}
        rotation={[0, Math.PI / 2, Math.PI / 3]}
        scale={[100, 10, 1]}
      />
    </Environment>
  )
}

export default function CenaCracha({
  ativa,
  textos,
}: {
  ativa: boolean
  textos: TextosCracha
}) {
  const prontas = useFontesProntas()
  return (
    <Canvas
      aria-hidden
      camera={{ fov: 20, position: [0, 0, 15] }}
      className="touch-pan-y"
      dpr={[1, 1.75]}
      frameloop={ativa ? "always" : "never"}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={Math.PI} />
      {/* O rapier carrega o wasm suspendendo; sem esta borda, o canvas
          inteiro remonta e perde o contexto do WebGL. */}
      <Suspense fallback={null}>
        {prontas ? (
          <Physics gravity={[0, -40, 0]} paused={!ativa} timeStep={1 / 60}>
            <Cordao textos={textos} />
          </Physics>
        ) : null}
      </Suspense>
      <Luzes />
    </Canvas>
  )
}
