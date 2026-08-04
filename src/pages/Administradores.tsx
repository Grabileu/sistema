import React, { useState, useEffect } from 'react'
import { HelpCircle, Plus, X } from 'lucide-react'
import type { LoggedUser, Employee } from '../App'

type AdministradoresProps = {
  loggedUser: LoggedUser | null
  setLoggedUser: (user: LoggedUser) => void
}

const Administradores: React.FC<AdministradoresProps> = ({ loggedUser, setLoggedUser }) => {
  const [showModal, setShowModal] = useState(false)
  const [nomeFuncionario, setNomeFuncionario] = useState('')
  const [funcionarios, setFuncionarios] = useState<Employee[]>([])
  const [funcionariosFiltrados, setFuncionariosFiltrados] = useState<Employee[]>([])

  useEffect(() => {
    // Carregar funcionários do localStorage
    const stored = localStorage.getItem('employees')
    if (stored) {
      try {
        setFuncionarios(JSON.parse(stored))
      } catch {
        setFuncionarios([])
      }
    }
  }, [])

  const handleInputChange = (value: string) => {
    setNomeFuncionario(value)
    
    if (value.trim().length === 0) {
      setFuncionariosFiltrados([])
    } else {
      const filtered = funcionarios.filter(f =>
        f.nomeCompleto.toLowerCase().includes(value.toLowerCase())
      )
      setFuncionariosFiltrados(filtered)
    }
  }

  const handleSelectFuncionario = (funcionario: Employee) => {
    setNomeFuncionario(funcionario.nomeCompleto)
    setFuncionariosFiltrados([])
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full border-2 border-blue-600"></div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Administradores do sistema</h1>
              <p className="text-gray-600 text-sm mt-1">Atribua ou restrinja o acesso dos administradores a determinadas telas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              <HelpCircle size={18} />
              Como usar?
            </button>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-full flex items-center gap-2 transition"
            >
              <Plus size={18} />
              Novo administrador
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="mb-6 pb-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <div className="w-5 h-5 text-gray-400">☰</div>
              Lista de administradores
            </h2>
          </div>

          {/* Empty State */}
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-24 h-24 mb-6">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full text-blue-200"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M30 50 Q30 35 45 35 Q60 35 60 50 Q60 65 45 65 Q30 65 30 50" />
                <path d="M20 70 L25 60" strokeLinecap="round" />
                <path d="M80 70 L75 60" strokeLinecap="round" />
                <path d="M35 45 L40 45" strokeLinecap="round" />
                <path d="M60 45 L55 45" strokeLinecap="round" />
                <path d="M45 58 L45 65" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="text-gray-500 font-semibold text-lg mb-2">Nenhum dado para visualização aqui</h3>
            <p className="text-gray-400 text-sm text-center max-w-md">
              Caso esteja realizando uma pesquisa, verifique os dados preenchidos e tente novamente!
            </p>
          </div>
        </div>
      </div>

      {/* Modal Novo Administrador */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-20 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600">
                    <path d="M12 8v8m-4-4h8" strokeLinecap="round" />
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </div>
                Novo administrador
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false)
                  setNomeFuncionario('')
                  setFuncionariosFiltrados([])
                }}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Nome do funcionário
              </label>
              <input
                type="text"
                value={nomeFuncionario}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Comece digitando o nome"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                autoFocus
              />

              {/* Dropdown de sugestões */}
              {funcionariosFiltrados.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-64 overflow-y-auto">
                  {funcionariosFiltrados.map((funcionario) => (
                    <button
                      key={funcionario.id}
                      type="button"
                      onClick={() => handleSelectFuncionario(funcionario)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 transition border-b border-gray-100 last:border-b-0 flex items-center justify-between group"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{funcionario.nomeCompleto}</p>
                        <p className="text-xs text-gray-500">{funcionario.email}</p>
                      </div>
                      <div className="text-gray-300 group-hover:text-blue-600 transition">
                        →
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Administradores
