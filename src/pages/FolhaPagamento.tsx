import { useState } from 'react'

type Step = 'filtros' | 'funcionarios' | 'gerar'

interface Filtros {
  unidadeNegocio: string
  departamento: string
  equipe: string
  cargo: string
}

const unidadesNegocio = [
  { label: 'Selecione', value: '' },
  { label: 'Unidade 1', value: 'unidade1' },
  { label: 'Unidade 2', value: 'unidade2' },
  { label: 'Unidade 3', value: 'unidade3' },
]

const departamentos = [
  { label: 'Selecione', value: '' },
  { label: 'Administrativo', value: 'admin' },
  { label: 'Vendas', value: 'vendas' },
  { label: 'Operacional', value: 'operacional' },
]

const equipes = [
  { label: 'Selecione', value: '' },
  { label: 'Equipe Administrativa', value: 'equipe-administrativa' },
  { label: 'Equipe Vendas', value: 'equipe-vendas' },
  { label: 'Equipe Operacional', value: 'equipe-operacional' },
]

const cargos = [
  { label: 'Selecione', value: '' },
  { label: 'Analista', value: 'analista' },
  { label: 'Supervisor', value: 'supervisor' },
  { label: 'Operador', value: 'operador' },
]

export default function FolhaPagamento({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [filtros, setFiltros] = useState<Filtros>({
    unidadeNegocio: '',
    departamento: '',
    equipe: '',
    cargo: '',
  })
  const [funcionariosSelecionados, setFuncionariosSelecionados] = useState<string[]>([])
  const [tipoFolha, setTipoFolha] = useState<'salario' | 'adicional' | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const handleFiltroChange = (field: keyof Filtros, value: any) => {
    setFiltros(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      if (!filtros.unidadeNegocio || !filtros.equipe || !filtros.cargo) {
        alert('Selecione unidade de negócio, equipe e cargo para continuar')
        return
      }
      setCurrentStep(2)
      return
    }

    if (currentStep === 2) {
      if (funcionariosSelecionados.length === 0) {
        alert('Selecione pelo menos um funcionário')
        return
      }
      setCurrentStep(3)
      return
    }

    if (currentStep === 3) {
      if (!tipoFolha) {
        alert('Selecione o tipo de folha')
        return
      }
      console.log('Gerando folha:', {
        tipoFolha,
        filtros,
        funcionariosSelecionados,
      })
      alert('Folha de pagamento gerada com sucesso!')
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const funcionarios = [
    { id: '1', nome: 'Gabriel Umbelino Felix', codigo: '#1', email: 'gabriel@email.com', equipe: 'Equipe Administrativa', turno: 'Turno Administrativo', iniciais: 'GU' },
    { id: '2', nome: 'Administrator Sopas E Confeitaria', codigo: '#0', email: 'admin@email.com', equipe: 'Equipe Administrativa', turno: 'Turno Administrativo', iniciais: 'AS' },
    { id: '3', nome: 'Maria Oliveira Costa', codigo: '#3', email: 'maria@email.com', equipe: 'Equipe Vendas', turno: 'Turno Vendas', iniciais: 'MO' },
    { id: '4', nome: 'Pedro Henrique Souza', codigo: '#4', email: 'pedro@email.com', equipe: 'Equipe Operacional', turno: 'Turno Operacional', iniciais: 'PH' },
    { id: '5', nome: 'Ana Carolina Martins', codigo: '#5', email: 'ana@email.com', equipe: 'Equipe Administrativo', turno: 'Turno Administrativo', iniciais: 'AC' },
  ]

  const itemsPerPage = 5
  const totalPages = Math.ceil(funcionarios.length / itemsPerPage)
  const paginatedFuncionarios = funcionarios.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const todosSelecionadosNaPagina = paginatedFuncionarios.every(func =>
    funcionariosSelecionados.includes(func.id)
  )

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const novosSelecionados = new Set(funcionariosSelecionados)
      paginatedFuncionarios.forEach(func => novosSelecionados.add(func.id))
      setFuncionariosSelecionados(Array.from(novosSelecionados))
    } else {
      const idsPagina = paginatedFuncionarios.map(func => func.id)
      setFuncionariosSelecionados(funcionariosSelecionados.filter(id => !idsPagina.includes(id)))
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Folha de pagamento</h1>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4 flex-wrap">
            {[
              { step: 1, label: 'Filtros' },
              { step: 2, label: 'Funcionários' },
              { step: 3, label: 'Gerar folha' },
            ].map((item, index) => {
              const isCurrent = currentStep === item.step
              const isVisited = item.step <= currentStep
              const isAvailable = item.step === 1 ||
(item.step === 2 && filtros.unidadeNegocio && filtros.equipe && filtros.cargo) ||
        (item.step === 3 && filtros.unidadeNegocio && filtros.equipe && filtros.cargo && funcionariosSelecionados.length > 0)

              return (
                <div key={item.step} className="flex items-center">
                  <button
                    onClick={() => isAvailable && setCurrentStep(item.step)}
                    disabled={!isAvailable}
                    className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold text-sm transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 text-white'
                        : isVisited
                        ? 'bg-green-600 text-white cursor-pointer hover:bg-green-700'
                        : 'bg-gray-200 text-gray-600'
                    } ${!isAvailable && !isVisited ? 'cursor-not-allowed' : ''}`}
                  >
                    {item.step}
                  </button>
                  <span className={`ml-3 text-sm font-medium ${isCurrent ? 'text-indigo-600' : 'text-gray-700'}`}>
                    {item.label}
                  </span>
                  {index < 2 && (
                    <div className={`ml-4 w-16 h-0.5 ${isVisited ? 'bg-green-600' : 'bg-gray-200'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-6">
        <div className="bg-white rounded-lg shadow">
          {currentStep === 1 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">1. Filtros</h2>
              <p className="text-sm text-gray-600 mb-8">Selecione os filtros para continuar</p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unidade de negócio</label>
                  <select
                    value={filtros.unidadeNegocio}
                    onChange={(e) => handleFiltroChange('unidadeNegocio', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {unidadesNegocio.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departamento</label>
                  <select
                    value={filtros.departamento}
                    onChange={(e) => handleFiltroChange('departamento', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {departamentos.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Equipe</label>
                  <select
                    value={filtros.equipe}
                    onChange={(e) => handleFiltroChange('equipe', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {equipes.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                  <select
                    value={filtros.cargo}
                    onChange={(e) => handleFiltroChange('cargo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {cargos.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">2. Funcionários</h2>
              <p className="text-sm text-gray-600 mb-6">Selecione os funcionários para a folha</p>

              <div className="mb-6 pb-4 border-b">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={todosSelecionadosNaPagina}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Selecionar todos da página</span>
                </label>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={todosSelecionadosNaPagina}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Funcionário</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">E-mail</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Equipe</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Turno</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedFuncionarios.map((func) => (
                      <tr key={func.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={funcionariosSelecionados.includes(func.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFuncionariosSelecionados([...funcionariosSelecionados, func.id])
                              } else {
                                setFuncionariosSelecionados(funcionariosSelecionados.filter(id => id !== func.id))
                              }
                            }}
                            className="w-4 h-4 text-indigo-600 rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-semibold text-gray-700">
                              {func.iniciais}
                            </div>
                            <a href="#" className="text-sm font-medium text-indigo-600 hover:underline">
                              {func.nome}
                            </a>
                            <span className="text-xs text-gray-500">{func.codigo}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{func.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{func.equipe}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{func.turno}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 text-sm text-gray-600 text-right">
                Página {currentPage}/{totalPages} - Exibindo {paginatedFuncionarios.length} de {funcionarios.length} registros.
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">3. Gerar folha</h2>
              <p className="text-sm text-gray-600 mb-8">Escolha o tipo da folha de pagamento</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <button
                  onClick={() => setTipoFolha('salario')}
                  className={`p-6 border-2 rounded-lg transition-all text-left ${
                    tipoFolha === 'salario'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  <h3 className="font-semibold text-gray-900 mb-2">Folha salarial</h3>
                  <p className="text-sm text-gray-600">Gera o agrupamento principal do período selecionado</p>
                </button>
                <button
                  onClick={() => setTipoFolha('adicional')}
                  className={`p-6 border-2 rounded-lg transition-all text-left ${
                    tipoFolha === 'adicional'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  <h3 className="font-semibold text-gray-900 mb-2">Folha adicional</h3>
                  <p className="text-sm text-gray-600">Gera o complemento de pagamentos e adicionais</p>
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Funcionários selecionados:</span> {funcionariosSelecionados.length}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Equipe:</span> {filtros.equipe || '-'}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Cargo:</span> {filtros.cargo || '-'}
                </p>
              </div>
            </div>
          )}

          <div className="px-8 py-4 flex justify-end">
            <button
              onClick={handleContinue}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              {currentStep === 3 ? 'Gerar Folha' : 'Continuar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
