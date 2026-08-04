import { createPortal } from 'react-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Edit2, Eye, FileText, MoreVertical, Search, Star } from 'lucide-react'
import Select from '../components/Select'
import { useClickOutside } from '../hooks/useClickOutside'

const filtroOpcoes = [
  { label: 'Todos', value: 'Todos' },
  { label: 'Presente', value: 'Presente' },
  { label: 'Falta', value: 'Falta' },
]

function ActionMenu({
  open,
  anchorRef,
  onClose,
  onVisualize,
}: {
  open: boolean
  anchorRef: React.RefObject<HTMLElement | null>
  onClose: () => void
  onVisualize: () => void
}) {
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

  useClickOutside(menuRef, onClose)

  const updatePosition = () => {
    const anchor = anchorRef.current
    const menu = menuRef.current
    if (!anchor || !menu) return

    const buttonRect = anchor.getBoundingClientRect()
    const menuRect = menu.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const spacing = 8

    const preferredLeft = buttonRect.right - menuRect.width
    const clampedLeft = Math.min(
      Math.max(spacing, preferredLeft),
      Math.max(spacing, viewportWidth - menuRect.width - spacing)
    )

    const belowTop = buttonRect.bottom + spacing
    const aboveTop = buttonRect.top - menuRect.height - spacing
    const canOpenBelow = belowTop + menuRect.height <= viewportHeight - spacing
    const canOpenAbove = aboveTop >= spacing

    let top = canOpenBelow ? belowTop : canOpenAbove ? aboveTop : Math.max(spacing, Math.min(belowTop, viewportHeight - menuRect.height - spacing))

    if (!canOpenBelow && !canOpenAbove) {
      top = Math.max(spacing, Math.min(buttonRect.top, viewportHeight - menuRect.height - spacing))
    }

    setPosition({ top, left: clampedLeft })
  }

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
  }, [open])

  useEffect(() => {
    if (!open) return
    const resizeHandler = () => updatePosition()
    window.addEventListener('resize', resizeHandler)
    window.addEventListener('scroll', resizeHandler, true)
    return () => {
      window.removeEventListener('resize', resizeHandler)
      window.removeEventListener('scroll', resizeHandler, true)
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-orientation="vertical"
      className="z-50 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
      style={{
        position: 'fixed',
        top: position?.top ?? 0,
        left: position?.left ?? 0,
      }}
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onVisualize()
          onClose()
        }}
        className="flex w-full items-center gap-3 text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
      >
        <Eye size={16} className="text-gray-500" />
        <span>Visualizar</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onClose}
        className="flex w-full items-center gap-3 text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
      >
        <FileText size={16} className="text-gray-500" />
        <span>Ver planilha Horário</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onClose}
        className="flex w-full items-center gap-3 text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
      >
        <Edit2 size={16} className="text-gray-500" />
        <span>Editar</span>
      </button>
    </div>,
    document.body
  )
}

export default function HistoricoDePonto({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [activeTab, setActiveTab] = useState('data')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)

  const [filters, setFilters] = useState({
    data: '2026-07-21',
    funcionario: '',
    cargo: 'Todos',
    equipe: 'Todos',
    turno: 'Todos',
    departamento: 'Selecione',
    situacao: 'Todos',
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">Hist�rico de ponto</h1>
            <Star className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        <div className="border-t border-gray-200">
          <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6">
            <div className="flex flex-wrap gap-3 py-3 text-sm font-semibold text-gray-700">
              <button
                type="button"
                onClick={() => setActiveTab('data')}
                className={`px-4 py-2 rounded ${activeTab === 'data' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-700'} `}
              >
                Por data
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('colaborador')}
                className={`px-4 py-2 rounded ${activeTab === 'colaborador' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-700'} `}
              >
                Por colaborador
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('mapa')}
                className={`px-4 py-2 rounded ${activeTab === 'mapa' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-700'} `}
              >
                Por mapa
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('foto')}
                className={`px-4 py-2 rounded ${activeTab === 'foto' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-700'} `}
              >
                Por foto
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('marqtab')}
                className={`px-4 py-2 rounded ${activeTab === 'marqtab' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-700'} `}
              >
                Por MarQTab
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] px-3 sm:px-4 py-6 space-y-6">
        <div className="bg-white rounded-lg shadow p-6 w-full">
          <div className="flex items-center gap-3 mb-4">
            <Search className="w-5 h-5 text-gray-500" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
              <p className="text-sm text-gray-500">Para uma busca mais específica, preencha os filtros que desejar.</p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-8 lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-1">
            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Data</label>
              <input
                type="date"
                value={filters.data}
                onChange={(e) => setFilters((prev) => ({ ...prev, data: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded bg-gray-50 text-gray-900"
              />
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Funcionário</label>
              <div className="relative">
                <input
                  type="text"
                  value={filters.funcionario}
                  onChange={(e) => setFilters((prev) => ({ ...prev, funcionario: e.target.value }))}
                  placeholder="Comece digitando o nome"
                  className="w-full px-3 py-2 border border-gray-200 rounded bg-gray-50 text-gray-900"
                />
              </div>
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Cargo</label>
              <Select
                options={filtroOpcoes}
                value={filters.cargo}
                onChange={(value) => setFilters((prev) => ({ ...prev, cargo: String(value) }))}
                placeholder="Selecione..."
              />
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Equipe</label>
              <Select
                options={filtroOpcoes}
                value={filters.equipe}
                onChange={(value) => setFilters((prev) => ({ ...prev, equipe: String(value) }))}
                placeholder="Selecione..."
              />
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Turno</label>
              <Select
                options={filtroOpcoes}
                value={filters.turno}
                onChange={(value) => setFilters((prev) => ({ ...prev, turno: String(value) }))}
                placeholder="Selecione..."
              />
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Departamento</label>
              <Select
                options={[
                  { label: 'Selecione', value: 'Selecione' },
                  { label: 'Financeiro', value: 'Financeiro' },
                ]}
                value={filters.departamento}
                onChange={(value) => setFilters((prev) => ({ ...prev, departamento: String(value) }))}
                placeholder="Selecione..."
              />
            </div>

            <div className="xl:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">Situação</label>
              <Select
                options={filtroOpcoes}
                value={filters.situacao}
                onChange={(value) => setFilters((prev) => ({ ...prev, situacao: String(value) }))}
                placeholder="Selecione..."
              />
            </div>

            <div className="xl:col-span-2 flex items-end justify-end">
              <button className="w-full rounded bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                Pesquisar
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 w-full">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
            <div className="text-sm text-gray-600">Página 1/1 - Exibindo 1 de 1 registros.</div>
            <div />
          </div>

          <div className="overflow-x-auto overflow-visible">
            <table className="min-w-full text-left text-sm text-gray-700">
              <thead className="border-b border-gray-200 text-gray-900">
                <tr>
                  <th className="py-3 px-4 font-semibold">Data</th>
                  <th className="py-3 px-4 font-semibold">Funcion�rio</th>
                  <th className="py-3 px-4 font-semibold">Equipe</th>
                  <th className="py-3 px-4 font-semibold">Registro de ponto</th>
                  <th className="py-3 px-4 font-semibold">Jornada prevista</th>
                  <th className="py-3 px-4 font-semibold">Hrs. trabalhadas</th>
                  <th className="py-3 px-4 font-semibold">Hrs. intervalo</th>
                  <th className="py-3 px-4 font-semibold">Situa��o</th>
                  <th className="py-3 px-4 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-4">21/07/2026</td>
                  <td className="py-4 px-4 text-blue-600">#1 Gabriel Umbelino Felix</td>
                  <td className="py-4 px-4">Equipe Administrativa</td>
                  <td className="py-4 px-4">08:10 - 12:05 · 13:26 - 17:30</td>
                  <td className="py-4 px-4">08:00 - 12:00 · 13:00 - 17:00</td>
                  <td className="py-4 px-4">07:59</td>
                  <td className="py-4 px-4">01:21</td>
                  <td className="py-4 px-4"><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Concluído</span></td>
                  <td className="py-4 px-4 text-right relative">
                    <button
                      ref={menuButtonRef}
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === 'row-1' ? null : 'row-1')}
                      className="inline-flex items-center rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                      aria-haspopup="menu"
                      aria-expanded={openMenuId === 'row-1'}
                    >
                      <MoreVertical size={18} />
                    </button>
                    <ActionMenu
                      open={openMenuId === 'row-1'}
                      anchorRef={menuButtonRef}
                      onClose={() => setOpenMenuId(null)}
                      onVisualize={() => onNavigate('dia-detalhes')}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
