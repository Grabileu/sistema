import { Mail, MessageSquare, Plus } from 'lucide-react'
import { useState } from 'react'

interface RegistroAuditoria {
  numero: number
  entrada: {
    data: string
    hora: string
    sincronizacao: string
  }
  saida: {
    data: string
    hora: string
    sincronizacao: string
  }
  pontoMarcadoUsando: string
  modeloAparelho: string
  idAparelho: string
  versaoAplicativo: string
}

const registrosAuditoria: RegistroAuditoria[] = [
  {
    numero: 1,
    entrada: {
      data: '21/07/2026',
      hora: '08:10:00',
      sincronizacao: '22/07 20:12:39',
    },
    saida: {
      data: '21/07/2026',
      hora: '17:30:00',
      sincronizacao: '22/07 20:12:39',
    },
    pontoMarcadoUsando: '-',
    modeloAparelho: '-',
    idAparelho: '-',
    versaoAplicativo: '-',
  },
  {
    numero: 2,
    entrada: {
      data: '21/07/2026',
      hora: '12:05:00',
      sincronizacao: '22/07 20:12:39',
    },
    saida: {
      data: '21/07/2026',
      hora: '12:05:00',
      sincronizacao: '22/07 20:12:39',
    },
    pontoMarcadoUsando: '-',
    modeloAparelho: '-',
    idAparelho: '-',
    versaoAplicativo: '-',
  },
  {
    numero: 3,
    entrada: {
      data: '21/07/2026',
      hora: '13:26:00',
      sincronizacao: '22/07 20:12:39',
    },
    saida: {
      data: '21/07/2026',
      hora: '13:26:00',
      sincronizacao: '22/07 20:12:39',
    },
    pontoMarcadoUsando: '-',
    modeloAparelho: '-',
    idAparelho: '-',
    versaoAplicativo: '-',
  },
  {
    numero: 4,
    entrada: {
      data: '21/07/2026',
      hora: '17:30:00',
      sincronizacao: '22/07 20:12:39',
    },
    saida: {
      data: '21/07/2026',
      hora: '17:30:00',
      sincronizacao: '22/07 20:12:39',
    },
    pontoMarcadoUsando: '-',
    modeloAparelho: '-',
    idAparelho: '-',
    versaoAplicativo: '-',
  },
]

export default function DiaDetalhes({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [currentDate, setCurrentDate] = useState(new Date('2026-07-21'))
  const [showAuditoriaModal, setShowAuditoriaModal] = useState(false)

  const handlePreviousDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() - 1)
    setCurrentDate(newDate)
  }

  const handleNextDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + 1)
    setCurrentDate(newDate)
  }

  const formatDate = (date: Date) => {
    const dia = date.toLocaleDateString('pt-BR', { weekday: 'long' })
    const data = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    return `${dia}, ${data}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="mx-auto w-full max-w-[calc(100%-1rem)] px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Detalhes do dia</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreviousDay}
              className="px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-gray-100 rounded"
            >
              ← Dia anterior
            </button>
            <button
              type="button"
              onClick={handleNextDay}
              className="px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-gray-100 rounded"
            >
              Próximo dia →
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] px-3 sm:px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-fr">
          {/* Column 1: Employee Card */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-xl p-8 h-full min-h-[600px]">
              <div className="flex flex-col items-center gap-6">
                {/* Avatar */}
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-300">
                  <span className="text-4xl font-semibold text-gray-400">GU</span>
                </div>

                {/* Employee Info */}
                <div className="text-center w-full">
                  <h2 className="text-sm font-semibold text-gray-900">Gabriel Umbelino Felix</h2>
                  <p className="text-xs text-gray-500 mt-1">Código #1</p>
                </div>

                <div className="w-full space-y-3 text-xs border-t pt-6">
                  <div>
                    <span className="text-gray-600">Cargo: </span>
                    <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium">
                      Cargo Administrativo
                    </a>
                  </div>
                  <div>
                    <span className="text-gray-600">Equipe: </span>
                    <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium">
                      Equipe Administrativa
                    </a>
                  </div>
                  <div>
                    <span className="text-gray-600">Turno: </span>
                    <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium">
                      Turno Administrativo
                    </a>
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex gap-3 pt-4 border-t w-full justify-center">
                  <button type="button" className="p-2 hover:bg-gray-100 rounded text-gray-400">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    </svg>
                  </button>
                  <button type="button" className="p-2 hover:bg-gray-100 rounded text-gray-400">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Date and Details */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-xl p-8 h-full min-h-[600px]">
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-700 font-medium">{formatDate(currentDate)}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-3">Status do dia:</p>
                  <div className="inline-block px-4 py-2 bg-green-100 rounded text-green-700 font-bold text-sm">
                    Concluído
                  </div>
                </div>

                <a href="#" className="text-indigo-600 hover:text-indigo-700 text-xs font-medium block">
                  Visualizar histórico de alteração
                </a>

                <div className="pt-6 border-t space-y-4">
                  <div>
                    <p className="text-xs text-gray-600">Número de registros</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">4</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Saldo do dia:</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">00:00:00</p>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Motivo do espelho de ponto:</p>
                  <p className="text-xs text-gray-700">Esqueci de Registrar</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Hours Grid */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-xl p-8 h-full min-h-[600px]">
              <h3 className="text-sm font-semibold text-gray-900 mb-6">Horas</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-2">Necessárias</p>
                  <p className="text-2xl font-bold text-gray-900">00:00</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Trabalhadas</p>
                  <p className="text-2xl font-bold text-gray-900">07:59</p>
                  <p className="text-xs text-orange-600 mt-1">D.S.R.</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Intervalo necessário</p>
                  <p className="text-2xl font-bold text-gray-900">00:00</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Intervalo realizado</p>
                  <p className="text-2xl font-bold text-gray-900">01:21</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Horas extras</p>
                  <p className="text-2xl font-bold text-green-600">+07:59</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Horas faltantes</p>
                  <p className="text-2xl font-bold text-gray-900">00:00</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Options */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-xl p-8 h-full min-h-[600px]">
              <h3 className="text-sm font-semibold text-gray-900 mb-6">Opções</h3>
              <div className="space-y-3">
                <div className="mb-4">
                  <a href="#" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                    ✓ Ajuste realizado neste dia
                  </a>
                </div>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 bg-indigo-600 text-white text-xs rounded font-semibold hover:bg-indigo-700 flex items-center justify-center gap-1"
                >
                  ⚙ Realizar ajuste
                </button>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 border border-indigo-600 text-indigo-600 text-xs rounded font-semibold hover:bg-indigo-50"
                >
                  ✎ Alterar motivo do espelho ponto
                </button>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 border border-red-600 text-red-600 text-xs rounded font-semibold hover:bg-red-50"
                >
                  🗑 Limpar ajustes, abonos e folgas
                </button>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 border border-indigo-600 text-indigo-600 text-xs rounded font-semibold hover:bg-indigo-50 flex items-center justify-center gap-1"
                >
                  📧 Enviar comprovante por e-mail
                </button>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 border border-indigo-600 text-indigo-600 text-xs rounded font-semibold hover:bg-indigo-50 flex items-center justify-center gap-1"
                >
                  💬 Enviar comunicado
                </button>

                <button
                  type="button"
                  className="w-full px-3 py-2.5 text-indigo-600 text-xs font-semibold hover:text-indigo-700"
                >
                  + Ver mais informações
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Registros do dia Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mt-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-semibold text-gray-900">Registros do dia</h2>
            <button
              type="button"
              onClick={() => setShowAuditoriaModal(true)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded hover:bg-indigo-700"
            >
              Auditoria de pontos
            </button>
          </div>

          <div className="flex items-end justify-between gap-8">
            <div className="flex-1 flex items-end justify-between gap-4">
              {[
                { time: '08:10:00', icon: '⚙' },
                { time: '12:05:00', icon: '⚙' },
                { time: '13:26:00', icon: '⚙' },
                { time: '17:30:00', icon: '⚙' },
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center gap-3">
                  <p className="text-sm font-semibold text-gray-900">{item.time}</p>
                  <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                  <button type="button" className="text-gray-400 hover:text-gray-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Auditoria de Pontos */}
      {showAuditoriaModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Auditoria dos Pontos</h2>
                <p className="text-sm text-gray-600 mt-1">{formatDate(currentDate)}</p>
              </div>
              <button
                onClick={() => setShowAuditoriaModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {registrosAuditoria.map((registro) => (
                  <div key={registro.numero} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    {/* Header do Card com Botão Ajuste */}
                    <div className="flex items-center justify-between bg-gray-50 px-4 py-3 border-b">
                      <h3 className="text-sm font-medium text-gray-900">{registro.numero}º Registro</h3>
                      <button
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-1.5 rounded transition-colors"
                      >
                        Ajuste
                      </button>
                    </div>

                    {/* Corpo do Card */}
                    <div className="px-4 py-4 space-y-4">
                      {/* Entrada */}
                      <div>
                        <h4 className="text-xs font-semibold text-gray-900 mb-2">Entrada - Ponto alterado</h4>
                        <p className="text-sm text-gray-700 font-medium">{registro.entrada.data} {registro.entrada.hora}</p>
                        <p className="text-xs text-gray-600">Sincronização: {registro.entrada.sincronizacao}</p>
                      </div>

                      {/* Divisor */}
                      <div className="border-t border-gray-200" />

                      {/* Saída */}
                      <div>
                        <h4 className="text-xs font-semibold text-gray-900 mb-2">Saída - Ponto alterado</h4>
                        <p className="text-sm text-gray-700 font-medium">{registro.saida.data} {registro.saida.hora}</p>
                        <p className="text-xs text-gray-600">Sincronização: {registro.saida.sincronizacao}</p>
                      </div>

                      {/* Divisor */}
                      <div className="border-t border-gray-200" />

                      {/* Ponto marcado usando */}
                      <div>
                        <label className="text-xs font-semibold text-gray-900">Ponto marcado usando</label>
                        <p className="text-sm text-gray-600 mt-1">{registro.pontoMarcadoUsando}</p>
                      </div>

                      {/* Modelo aparelho */}
                      <div>
                        <label className="text-xs font-semibold text-gray-900">Modelo aparelho</label>
                        <p className="text-sm text-gray-600 mt-1">{registro.modeloAparelho}</p>
                      </div>

                      {/* ID do aparelho */}
                      <div>
                        <label className="text-xs font-semibold text-gray-900">ID do aparelho</label>
                        <p className="text-sm text-gray-600 mt-1">{registro.idAparelho}</p>
                      </div>

                      {/* Versão do aplicativo */}
                      <div>
                        <label className="text-xs font-semibold text-gray-900">Versão do aplicativo</label>
                        <p className="text-sm text-gray-600 mt-1">{registro.versaoAplicativo}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-100 border-t px-6 py-4 flex justify-center gap-4">
              <button
                onClick={() => setShowAuditoriaModal(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium px-6 py-2 rounded transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
