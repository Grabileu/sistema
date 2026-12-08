import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { MoreVertical, Edit2, Trash2 } from 'lucide-react'
import DeleteConfirmModal from '../components/DeleteConfirmModal'

interface Position {
  id: string
  codigo: string
  nome: string
  totalFuncionarios: number
  criadoEm: string
}

interface PositionsProps {
  positions: Position[]
  onNavigate?: (route: string) => void
  onDeletePosition?: (id: string) => void
  onEditPosition?: (id: string) => void
}

const Positions: React.FC<PositionsProps> = ({ positions, onNavigate, onDeletePosition, onEditPosition }) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; nome: string } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const updateActionMenuPosition = () => {
    const button = menuButtonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    const menuWidth = 176
    const menuHeight = 80
    const margin = 8
    const gap = 8
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openAbove = spaceBelow < menuHeight + gap && spaceAbove > spaceBelow
    const maxLeft = Math.max(margin, window.innerWidth - menuWidth - margin)

    setMenuPosition({
      top: openAbove
        ? Math.max(margin, rect.top - menuHeight - gap)
        : Math.min(rect.bottom + gap, window.innerHeight - menuHeight - margin),
      left: Math.min(Math.max(margin, rect.left + (rect.width - menuWidth) / 2), maxLeft)
    })
  }

  const toggleActionMenu = (id: string, event: React.MouseEvent<HTMLButtonElement>) => {
    if (openMenuId === id) {
      setOpenMenuId(null)
      setMenuPosition(null)
      return
    }

    menuButtonRef.current = event.currentTarget
    updateActionMenuPosition()
    setOpenMenuId(id)
  }

  useLayoutEffect(() => {
    if (openMenuId) updateActionMenuPosition()
  }, [openMenuId])

  useEffect(() => {
    if (!openMenuId) return

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return
      setOpenMenuId(null)
      setMenuPosition(null)
    }

    const handleViewportChange = () => updateActionMenuPosition()

    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('resize', handleViewportChange)
    window.addEventListener('scroll', handleViewportChange, true)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('scroll', handleViewportChange, true)
    }
  }, [openMenuId])

  const handleDelete = (id: string, nome: string) => {
    setPendingDelete({ id, nome })
    setOpenMenuId(null)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    onDeletePosition?.(pendingDelete.id)
    setPendingDelete(null)
  }

  const cancelDelete = () => {
    setPendingDelete(null)
  }

  const openPosition = positions.find((position) => position.id === openMenuId)

  return (
    <div className="min-h-screen bg-slate-50">
      {pendingDelete && (
        <DeleteConfirmModal
          title="Excluir cargo"
          description="Tem certeza que deseja excluir o cargo abaixo?"
          itemName={pendingDelete.nome}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
      {openPosition && menuPosition && createPortal(
        <div
          ref={menuRef}
          className="fixed z-[100] w-44 rounded-md border border-slate-200 bg-white py-1 shadow-xl"
          style={{ top: menuPosition.top, left: menuPosition.left }}
        >
          <button
            onClick={() => {
              onEditPosition?.(openPosition.id)
              setOpenMenuId(null)
              setMenuPosition(null)
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <Edit2 size={16} />
            Editar
          </button>
          <button
            onClick={() => handleDelete(openPosition.id, openPosition.nome)}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            Excluir
          </button>
        </div>,
        document.body
      )}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Lista de cargos</h1>
            <p className="mt-1 text-sm text-slate-500">Visualize e organize os cargos da empresa.</p>
          </div>
          <button
            onClick={() => onNavigate?.('cadastro-cargo')}
            className="app-button-primary"
          >
            Cadastrar cargo
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
        <div className="app-card overflow-visible">
          {positions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8">
                <p className="text-lg font-semibold text-slate-700">Nenhum cargo cadastrado</p>
                <p className="mt-1 text-sm text-slate-500">Cadastre o primeiro cargo para começar.</p>
                <button
                  onClick={() => onNavigate?.('cadastro-cargo')}
                  className="mt-4 app-button-primary"
                >
                  Cadastrar primeiro cargo
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-right text-sm text-slate-600">
                Exibindo {positions.length} registro(s)
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Código</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Nome</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Total de funcionários</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Criado em</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    {positions.map((position) => (
                      <tr key={position.id} className="transition hover:bg-slate-50">
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900">{position.codigo}</td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="cursor-pointer text-sm font-medium text-blue-700 hover:text-blue-800">{position.nome}</span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900">{position.totalFuncionarios}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900">{position.criadoEm}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                          <div className="relative">
                            <button
                              ref={openMenuId === position.id ? menuButtonRef : null}
                              onClick={(event) => toggleActionMenu(position.id, event)}
                              className="rounded-lg p-1.5 transition hover:bg-slate-100"
                            >
                              <MoreVertical size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Positions
