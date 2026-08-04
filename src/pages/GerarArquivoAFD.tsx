import { useState } from 'react'
import Select from '../components/Select'

type Step = 'filtros' | 'funcionarios' | 'gerar'

interface Filtros {
  unidadeNegocio: string
  departamento: string
  exibirDemitidos: boolean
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

export default function GerarArquivoAFD({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [filtros, setFiltros] = useState<Filtros>({
    unidadeNegocio: '',
    departamento: '',
    exibirDemitidos: false,
  })
  const [funcionariosSelecionados, setFuncionariosSelecionados] = useState<string[]>([])
  const [tipoArquivo, setTipoArquivo] = useState<'afd-portaria-671' | 'afd-portaria-1510' | 'acjef' | 'afdt' | 'aej' | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [dataInicial, setDataInicial] = useState('')
  const [dataFinal, setDataFinal] = useState('')

  const handleFiltroChange = (field: keyof Filtros, value: any) => {
    setFiltros(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      if (!filtros.unidadeNegocio) {
        alert('Selecione uma unidade de negócio')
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
      if (!tipoArquivo) {
        alert('Selecione um tipo de arquivo')
        return
      }
      if (!dataInicial || !dataFinal) {
        alert('Preencha as datas inicial e final')
        return
      }
      // Gerar arquivo
      console.log('Gerando arquivo:', {
        tipoArquivo,
        dataInicial,
        dataFinal,
        funcionarios: funcionariosSelecionados,
        unidadeNegocio: filtros.unidadeNegocio
      })
      alert('Arquivo gerado com sucesso!')
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const funcionarios = [
    { 
      id: '1', 
      nome: 'Gabriel Umbelino Felix', 
      codigo: '#1',
      email: 'juscelinomauro9@gmail.com',
      equipe: 'Equipe Administrativa',
      turno: 'Turno Administrativo',
      iniciais: 'GU'
    },
    { 
      id: '2', 
      nome: 'Administrator Sopas E Confeitaria', 
      codigo: '#0',
      email: 'corafinaumbellino@gmail.com',
      equipe: 'Equipe Administrativa',
      turno: 'Turno Administrativo',
      iniciais: 'AS'
    },
    { 
      id: '3', 
      nome: 'Maria Oliveira Costa', 
      codigo: '#3',
      email: 'maria.oliveira@gmail.com',
      equipe: 'Equipe Vendas',
      turno: 'Turno Vendas',
      iniciais: 'MO'
    },
    { 
      id: '4', 
      nome: 'Pedro Henrique Souza', 
      codigo: '#4',
      email: 'pedro.souza@gmail.com',
      equipe: 'Equipe Operacional',
      turno: 'Turno Operacional',
      iniciais: 'PH'
    },
    { 
      id: '5', 
      nome: 'Ana Carolina Martins', 
      codigo: '#5',
      email: 'ana.martins@gmail.com',
      equipe: 'Equipe Administrativo',
      turno: 'Turno Administrativo',
      iniciais: 'AC'
    },
  ]

  const itemsPerPage = 5
  const totalPages = Math.ceil(funcionarios.length / itemsPerPage)
  const paginatedFuncionarios = funcionarios.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const todosOsFuncionariosEsteemSelecionados = paginatedFuncionarios.every(func =>
    funcionariosSelecionados.includes(func.id)
  )

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const novosSelecionados = new Set(funcionariosSelecionados)
      paginatedFuncionarios.forEach(func => novosSelecionados.add(func.id))
      setFuncionariosSelecionados(Array.from(novosSelecionados))
    } else {
      const novosSelecionados = funcionariosSelecionados.filter(
        id => !paginatedFuncionarios.map(f => f.id).includes(id)
      )
      setFuncionariosSelecionados(novosSelecionados)
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Gerar arquivo AFD</h1>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4">
            {[
              { step: 1, label: 'Filtros' },
              { step: 2, label: 'Funcionários' },
              { step: 3, label: 'Gerar arquivo' }
            ].map((item, index) => {
              const isCurrent = currentStep === item.step
              const isVisited = item.step <= currentStep
              const isAvailable = item.step === 1 || 
                (item.step === 2 && filtros.unidadeNegocio) ||
                (item.step === 3 && filtros.unidadeNegocio && funcionariosSelecionados.length > 0)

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

      {/* Content */}
      <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-6">
        <div className="bg-white rounded-lg shadow">
          {/* Step 1: Filtros */}
          {currentStep === 1 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">1. Filtros</h2>
              <p className="text-sm text-gray-600 mb-8">Selecione um dos filtros para continuar</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unidade de negócio</label>
                  <select
                    value={filtros.unidadeNegocio}
                    onChange={(e) => handleFiltroChange('unidadeNegocio', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {unidadesNegocio.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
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
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Exibir funcionários demitidos?</label>
                  <select
                    value={filtros.exibirDemitidos ? 'sim' : 'nao'}
                    onChange={(e) => handleFiltroChange('exibirDemitidos', e.target.value === 'sim')}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="nao">Não</option>
                    <option value="sim">Sim</option>
                  </select>
                </div>
              </div>

              {/* Aviso */}
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-sm font-semibold text-red-700 mb-2">ATENÇÃO: A geração de arquivos AFD e AFDT não podem ser feitas nos seguintes horários:</p>
                <ul className="text-sm text-red-600 space-y-1">
                  <li>Horário bloqueado: 08:55 até 09:15</li>
                  <li>Horário bloqueado: 11:55 até 12:15</li>
                  <li>Horário bloqueado: 12:55 até 13:15</li>
                </ul>
              </div>
            </div>
          )}

          {/* Step 2: Funcionários */}
          {currentStep === 2 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">2. Funcionários</h2>

              {/* Select All Checkbox */}
              <div className="mb-6 pb-4 border-b">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={todosOsFuncionariosEsteemSelecionados}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Selecionar todos os funcionários</span>
                </label>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={todosOsFuncionariosEsteemSelecionados}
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
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">{func.email}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">{func.equipe}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">{func.turno}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-6 text-sm text-gray-600 text-right">
                Página {currentPage}/{totalPages} - Exibindo {paginatedFuncionarios.length} de {funcionarios.length} registros.
              </div>
            </div>
          )}

          {/* Step 3: Gerar Arquivo */}
          {currentStep === 3 && (
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">3. Gerar arquivo</h2>
              <p className="text-sm text-indigo-600 mb-8">Preencha as informações do arquivo</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Data Inicial e Final */}
                <div>
                  <label className="block text-sm font-medium text-indigo-600 mb-2">
                    Data inicial e final<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="DD/MM/YYYY - DD/MM/YYYY"
                    value={`${dataInicial} - ${dataFinal}`}
                    onChange={(e) => {
                      const [inicio, fim] = e.target.value.split(' - ')
                      setDataInicial(inicio || '')
                      setDataFinal(fim || '')
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-100"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">23/06/2026 - 22/07/2026</p>
                </div>

                {/* Tipo de Arquivo */}
                <div>
                  <label className="block text-sm font-medium text-indigo-600 mb-2">
                    Selecione o tipo de arquivo<span className="text-red-500">*</span>
                  </label>
                  <select
                    value={tipoArquivo || ''}
                    onChange={(e) => setTipoArquivo(e.target.value as 'afd-portaria-671' | 'afd-portaria-1510' | 'acjef' | 'afdt' | 'aej' | null)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Selecione</option>
                    <option value="afd-portaria-671">AFD - Portaria 671</option>
                    <option value="afd-portaria-1510">AFD - Portaria 1510</option>
                    <option value="acjef">ACJEF</option>
                    <option value="afdt">AFDT</option>
                    <option value="aej">AEJ</option>
                  </select>
                  {!tipoArquivo && (
                    <p className="text-xs text-red-500 mt-1">Campo obrigatório!</p>
                  )}
                </div>
              </div>

              {/* Aviso */}
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-sm font-semibold text-red-700 mb-2">ATENÇÃO: A geração de arquivos AFD e AFDT não podem ser feitas nos seguintes horários:</p>
                <ul className="text-sm text-red-600 space-y-1">
                  <li>Horário bloqueado: 08:55 até 09:15</li>
                  <li>Horário bloqueado: 11:55 até 12:15</li>
                  <li>Horário bloqueado: 12:55 até 13:15</li>
                </ul>
              </div>
            </div>
          )}

          {/* Footer with Buttons */}
          <div className="border-t px-8 py-4 flex justify-between">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`px-6 py-2 border border-gray-300 rounded-md text-sm font-medium transition-colors ${
                currentStep === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Voltar
            </button>
            <button
              onClick={handleContinue}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              {currentStep === 3 ? 'Gerar Arquivo' : 'Continuar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
