import React from 'react'
import type { Employee, Team } from '../App'
import { Search, ChevronRight, ChevronLeft, MoreHorizontal } from 'lucide-react'
import DatePicker from '../components/DatePicker'
import GenericEditModal from '../components/GenericEditModal'
import Select from '../components/Select'

interface PlanilhaHorarioProps {
  onNavigate?: (route: string) => void
  employees: Employee[]
  teams?: Team[]
}

const PlanilhaHorario: React.FC<PlanilhaHorarioProps> = ({ onNavigate, employees, teams = [] }) => {
  const headerLabels = [
    'Dias',
    'Registros',
    'Jornada prevista',
    'H.T.',
    'H.N.',
    'H.E.',
    'H.F.',
    'Saldo',
    'Incidentes',
    'Motivo',
  ]

  const weekdays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
  const pad2 = (value: number) => String(value).padStart(2, '0')
  const formatInputDate = (date: Date) => `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`
  const parseDateFromString = (rawValue: string): Date | null => {
    const formatted = rawValue.trim()
    if (!/^(\d{2})\/(\d{2})\/(\d{4})$/.test(formatted)) return null
    const [day, month, year] = formatted.split('/').map((part) => parseInt(part, 10))
    if (!day || !month || !year) return null
    const parsed = new Date(year, month - 1, day)
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null
    return parsed
  }
  const formatDayLabel = (date: Date) => `${weekdays[date.getDay()]} - ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}`
  const formatPeriodRange = (start: Date, end: Date) => {
    return `${pad2(start.getDate())}/${pad2(start.getMonth() + 1)}/${start.getFullYear()} - ${pad2(end.getDate())}/${pad2(end.getMonth() + 1)}/${end.getFullYear()}`
  }
  const createRowForDate = (date: Date) => ({
    dias: formatDayLabel(date),
    registros: '-',
    jornada: '08:00 - 12:00 - 13:00 - 17:00',
    ht: '00:00',
    hn: '08:00',
    he: '00:00',
    hf: '00:00',
    saldo: '+ 00:00',
    incidentes: 'Sem registro',
    motivo: '',
  })

  const buildRowsBetweenDates = (start: Date, end: Date) => {
    const rows: Array<Record<string, string>> = []
    const current = new Date(start.getFullYear(), start.getMonth(), start.getDate())
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate())
    while (current <= last) {
      rows.push(createRowForDate(new Date(current)))
      current.setDate(current.getDate() + 1)
    }
    return rows
  }

  const buildRowsThroughDate = (date: Date) => buildRowsBetweenDates(new Date(date.getFullYear(), date.getMonth(), 1), date)

  const colRefs = React.useRef<Array<HTMLTableColElement | null>>([])
  const tableRef = React.useRef<HTMLTableElement | null>(null)
  const [currentDate, setCurrentDate] = React.useState<Date>(() => new Date())
  const [startDate, setStartDate] = React.useState<Date>(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [endDate, setEndDate] = React.useState<Date>(() => new Date())
  const [startDateInput, setStartDateInput] = React.useState<string>(() => formatInputDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1)))
  const [endDateInput, setEndDateInput] = React.useState<string>(() => formatInputDate(new Date()))
  const [colWidths, setColWidths] = React.useState<number[]>([])
  const [rows, setRows] = React.useState<Array<Record<string, string>>>(() => buildRowsBetweenDates(new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()))
  const [searchName, setSearchName] = React.useState('')
  const [selectedTeam, setSelectedTeam] = React.useState<string>('')
  const [appliedSearchName, setAppliedSearchName] = React.useState('')
  const [appliedSelectedTeam, setAppliedSelectedTeam] = React.useState('')
  const [registroModalRow, setRegistroModalRow] = React.useState<number | null>(null)
  const [registroModalType, setRegistroModalType] = React.useState<'ajustes' | 'abono' | 'folga'>('ajustes')
  const [registroModalReason, setRegistroModalReason] = React.useState('')
  const [registroModalReasonError, setRegistroModalReasonError] = React.useState(false)
  const [registroModalOtherReason, setRegistroModalOtherReason] = React.useState('')
  const [registroModalOtherReasonError, setRegistroModalOtherReasonError] = React.useState(false)
  const [registroModalPeriodErrors, setRegistroModalPeriodErrors] = React.useState<Record<string, string>>({})
  const [registroModalReasonOptions] = React.useState<Array<{ label: string; value: string }>>([
    { label: 'Selecione', value: '' },
    { label: 'Esqueci de registrar', value: 'Esqueci de registrar' },
    { label: 'Sem internet no momento do ponto', value: 'Sem internet no momento do ponto' },
    { label: 'Outro', value: 'Outro' },
  ])
  const [registroModalFile, setRegistroModalFile] = React.useState<File | null>(null)
  const [registroModalPeriods, setRegistroModalPeriods] = React.useState<Array<{ id: string; entradaData: string; entradaHora: string; saidaData: string; saidaHora: string }>>([])
  const [employeePage, setEmployeePage] = React.useState(0)
  const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<string | null>(() => employees[0]?.id ?? null)

  const filteredEmployees = React.useMemo(() => {
    const normalizedSearch = appliedSearchName.trim().toLowerCase()
    const normalizedTeamId = appliedSelectedTeam.trim()
    const selectedTeamData = teams.find((team) => team.id === normalizedTeamId)
    const selectedTeamEmployeeIds = new Set(selectedTeamData?.employeeIds ?? [])

    return employees.filter((employee) => {
      const matchesName = !normalizedSearch || employee.nomeCompleto.toLowerCase().includes(normalizedSearch)
      const matchesTeam = !normalizedTeamId || employee.equipe === selectedTeamData?.nome || selectedTeamEmployeeIds.has(employee.id)
      return matchesName && matchesTeam
    })
  }, [employees, appliedSearchName, appliedSelectedTeam, teams])

  const selectedEmployee = filteredEmployees.find((emp) => emp.id === selectedEmployeeId) ?? filteredEmployees[0] ?? employees[0]
  const [hoveredCell, setHoveredCell] = React.useState<{row: number; col: number} | null>(null)
  const [editingCell, setEditingCell] = React.useState<{row: number; col: number} | null>(null)
  const [showHTTooltip, setShowHTTooltip] = React.useState(false)

  const startXRef = React.useRef<number>(0)
  const startWidthsRef = React.useRef<number[]>([])
  const resizingIndexRef = React.useRef<number | null>(null)

  const onMouseMove = (ev: MouseEvent) => {
    const idx = resizingIndexRef.current
    if (idx === null) return
    const delta = ev.clientX - startXRef.current
    const next = [...startWidthsRef.current]
    next[idx] = Math.max(idx === 1 ? 140 : 60, startWidthsRef.current[idx] + delta)
    // ensure 'Registros' (index 1) is at least as wide as 'Jornada prevista' (index 2)
    if (idx === 2) {
      next[1] = Math.max(next[1] || 0, next[2])
    }
    if (idx === 1) {
      next[1] = Math.max(next[1], next[2] || 140)
    }
    setColWidths(next)
  }

  const stopResize = () => {
    resizingIndexRef.current = null
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', stopResize)
  }

  const startResize = (e: React.MouseEvent, index: number) => {
    e.preventDefault()
    startXRef.current = (e as any).clientX
    startWidthsRef.current = colRefs.current.map((c) => c?.getBoundingClientRect().width ?? 100)
    resizingIndexRef.current = index
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', stopResize)
  }

  React.useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      if (now.toDateString() !== currentDate.toDateString()) {
        setCurrentDate(now)
        setEndDate(now)
        setEndDateInput(formatInputDate(now))
        setRows(buildRowsBetweenDates(startDate, now))
      }
    }, 60_000)
    return () => clearInterval(interval)
  }, [currentDate, startDate])

  React.useEffect(() => {
    // initialize widths after first paint
    const raf = requestAnimationFrame(() => {
      // try to load persisted widths
      try {
        const raw = localStorage.getItem('planilha_col_widths')
        if (raw) {
          const parsed = JSON.parse(raw) as number[]
          if (Array.isArray(parsed) && parsed.length === headerLabels.length) {
            // ensure registros >= jornada prevista
            parsed[1] = Math.max(parsed[1] || 0, parsed[2] || 140)
            setColWidths(parsed)
            return
          }
        }
      } catch {}

      const table = tableRef.current
      if (!table) return
      const n = headerLabels.length
      const widths: number[] = new Array(n).fill(80)
      for (let i = 0; i < n; i++) {
        let max = 60
        for (let r = 0; r < table.rows.length; r++) {
          const row = table.rows[r]
          const cell = row.cells[i]
          if (!cell) continue
          const child = cell.firstElementChild as HTMLElement | null
          const measureEl = child ?? cell
          const w = measureEl.scrollWidth
          if (w > max) max = w
        }
        widths[i] = Math.max(i === 1 ? 140 : 80, Math.ceil(max) + 24)
      }
      // ensure 'Registros' is at least as wide as 'Jornada prevista'
      if (widths.length) {
        widths[1] = Math.max(widths[1], widths[2] || 140)
        setColWidths(widths)
      }
    })
    return () => {
      cancelAnimationFrame(raf)
      stopResize()
    }
  }, [])

  // persist column widths whenever they change
  React.useEffect(() => {
    try {
      if (colWidths && colWidths.length) {
        localStorage.setItem('planilha_col_widths', JSON.stringify(colWidths))
      }
    } catch {}
  }, [colWidths])

  const autoSize = React.useCallback((index: number) => {
    const table = tableRef.current
    if (!table) return

    let max = 60
    // iterate all rows and measure the cell content width
    for (let r = 0; r < table.rows.length; r++) {
      const row = table.rows[r]
      const cell = row.cells[index]
      if (!cell) continue
      // measure inner content width
      const child = cell.firstElementChild as HTMLElement | null
      const measureEl = child ?? cell
      const w = measureEl.scrollWidth
      if (w > max) max = w
    }

    // add some padding buffer
    let desired = Math.max(index === 1 ? 140 : 60, Math.ceil(max) + 24)
    setColWidths((prev) => {
      const next = [...prev]
      // if autosizing 'Registros', ensure it's not smaller than jornada
      if (index === 1) {
        const jornadaW = prev[2] || 140
        desired = Math.max(desired, jornadaW)
      }
      next[index] = desired
      // if autosizing 'Jornada prevista', make 'Registros' at least as wide
      if (index === 2) {
        next[1] = Math.max(next[1] || 0, desired)
      }
      return next
    })
  }, [])

  const formatDias = (s: string) => {
    if (!s) return s
    for (let i = 0; i < s.length; i++) {
      const ch = s[i]
      if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(ch)) {
        return s.slice(0, i) + ch.toUpperCase() + s.slice(i + 1)
      }
    }
    return s
  }

  const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
  const weekdayNames: Record<string, string> = {
    dom: 'domingo',
    seg: 'segunda-feira',
    ter: 'terça-feira',
    qua: 'quarta-feira',
    qui: 'quinta-feira',
    sex: 'sexta-feira',
    sáb: 'sábado',
  }

  const formatModalTitle = (dias: string) => {
    const [weekday, date] = dias.split(' - ')
    if (!weekday || !date) return dias
    const [day, month] = date.split('/')
    const monthIndex = Number(month) - 1
    const normalizedMonth = monthNames[monthIndex] ?? ''
    return `${weekdayNames[weekday] ?? weekday}, ${Number(day)} ${normalizedMonth} ${new Date().getFullYear()}`
  }

  const handleOpenRegistroModal = (rowIndex: number) => {
    setRegistroModalRow(rowIndex)
    setRegistroModalType('ajustes')
    setRegistroModalReason('')
    setRegistroModalOtherReason('')
    setRegistroModalReasonError(false)
    setRegistroModalOtherReasonError(false)
    setRegistroModalPeriodErrors({})
    setRegistroModalFile(null)
    setHoveredCell(null)
    setEditingCell(null)
  }

  const handleCloseRegistroModal = () => {
    setRegistroModalRow(null)
    setRegistroModalReasonError(false)
    setRegistroModalOtherReasonError(false)
    setRegistroModalPeriodErrors({})
  }

  const handleSubmitRegistroModal = () => {
    if (!registroModalReason.trim()) {
      setRegistroModalReasonError(true)
      return
    }

    if (registroModalReason === 'Outro' && !registroModalOtherReason.trim()) {
      setRegistroModalOtherReasonError(true)
      return
    }

    const invalidPeriod = registroModalPeriods.find((period) => {
      const entrada = parseTime(period.entradaHora)
      const saida = parseTime(period.saidaHora)
      return entrada === null || saida === null || saida < entrada
    })

    if (invalidPeriod) {
      setRegistroModalPeriodErrors((prev) => ({
        ...prev,
        [invalidPeriod.id]: 'A saída não pode ser menor que a entrada.'
      }))
      return
    }

    if (registroModalRow === null) {
      handleCloseRegistroModal()
      return
    }

    const reasonText = registroModalReason === 'Outro'
      ? `Outro: ${registroModalOtherReason.trim()}`
      : registroModalReason

    const periodText = registroModalPeriods
      .flatMap((period) => [period.entradaHora, period.saidaHora])
      .filter(Boolean)
      .join(' - ')

    setRows((prevRows) => {
      const nextRows = [...prevRows]
      nextRows[registroModalRow] = {
        ...nextRows[registroModalRow],
        motivo: reasonText,
        registros: periodText || nextRows[registroModalRow].registros,
      }
      return nextRows
    })

    handleCloseRegistroModal()
  }

  const handleAddPeriodo = () => {
    setRegistroModalPeriods((prev) => [
      ...prev,
      {
        id: `period-${Date.now()}`,
        entradaData: formatInputDate(new Date()),
        entradaHora: '00:00',
        saidaData: formatInputDate(new Date()),
        saidaHora: '00:00',
      }
    ])
  }

  const formatTimeInput = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 4)
    if (!digits) return ''
    if (digits.length <= 2) return digits
    return `${digits.slice(0, 2)}:${digits.slice(2)}`
  }

  const normalizeTimeOnBlur = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 4)
    if (!digits) return ''
    if (digits.length === 1) return `0${digits}:00`
    if (digits.length === 2) return `${digits}:00`

    const hours = parseInt(digits.slice(0, 2), 10)
    const minutes = parseInt(digits.slice(2).padEnd(2, '0'), 10)
    const validHours = Math.min(Math.max(hours, 0), 23)
    const validMinutes = Math.min(Math.max(minutes, 0), 59)

    return `${String(validHours).padStart(2, '0')}:${String(validMinutes).padStart(2, '0')}`
  }

  const parseTime = (value: string) => {
    const match = value.match(/^(\d{2}):(\d{2})$/)
    if (!match) return null
    const hours = Number(match[1])
    const minutes = Number(match[2])
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
    return hours * 60 + minutes
  }

  const handleUpdatePeriodo = (id: string, field: string, value: string) => {
    const normalizedValue = field === 'entradaHora' || field === 'saidaHora'
      ? formatTimeInput(value)
      : value
    setRegistroModalPeriods((prev) => prev.map((period) => period.id === id ? { ...period, [field]: normalizedValue } : period))
    setRegistroModalPeriodErrors((prev) => {
      if (!prev[id]) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const handleBlurHoraPeriodo = (id: string, field: 'entradaHora' | 'saidaHora', value: string) => {
    const normalizedValue = normalizeTimeOnBlur(value)
    setRegistroModalPeriods((prev) => prev.map((period) => period.id === id ? { ...period, [field]: normalizedValue } : period))
  }

  const handleRemovePeriodo = (id: string) => {
    setRegistroModalPeriods((prev) => prev.filter((period) => period.id !== id))
  }

  const isTodayFromDias = (s: string) => {
    if (!s) return false
    const m = s.match(/(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/)
    if (!m) return false
    const parts = m[1].split('/')
    const day = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10)
    const today = new Date()
    return day === today.getDate() && month === (today.getMonth() + 1)
  }

  const computeRegistroStatus = (row: Record<string, string>) => {
    if (isTodayFromDias(row.dias)) return 'gray'
    const reg = (row.registros || '').trim()
    if (!reg || reg === '-') return 'red'
    const matches = reg.match(/\d{1,2}:\d{2}/g) || []
    if (matches.length >= 4) return 'green'
    if (matches.length === 3) return 'yellow'
    return 'red'
  }

  const applyFilters = React.useCallback(() => {
    const parsedStart = parseDateFromString(startDateInput)
    const parsedEnd = parseDateFromString(endDateInput)

    if (parsedStart && parsedEnd) {
      const normalizedStart = new Date(parsedStart.getFullYear(), parsedStart.getMonth(), parsedStart.getDate())
      const normalizedEnd = new Date(parsedEnd.getFullYear(), parsedEnd.getMonth(), parsedEnd.getDate())
      setStartDate(normalizedStart)
      setEndDate(normalizedEnd)
      setRows(buildRowsBetweenDates(normalizedStart, normalizedEnd))
    }

    setAppliedSearchName(searchName)
    setAppliedSelectedTeam(selectedTeam)
    setEmployeePage(0)
  }, [endDateInput, searchName, selectedTeam, startDateInput])

  const statusLabelFor = (s: string) => {
    switch (s) {
      case 'gray': return 'Hoje'
      case 'green': return 'Presença completa'
      case 'yellow': return 'Faltou uma batida'
      case 'red': return 'Sem presença'
      default: return ''
    }
  }

  const statusClassFor = (s: string) => {
    switch (s) {
      case 'gray': return 'bg-gray-400'
      case 'green': return 'bg-green-500'
      case 'yellow': return 'bg-yellow-400'
      case 'red': return 'bg-red-500'
      default: return 'bg-gray-400'
    }
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-700">Planilha Horário</h1>
            <p className="text-sm text-slate-500">Edite, adicione e reorganize os pontos marcados pelo seu colaborador em tempo real</p>
          </div>
        </div>

        <div className="mt-6 border-t pt-6">
          <div className="bg-white border rounded-lg p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-[260px] min-w-[220px]">
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">Colaborador</label>
                <div className="relative">
                  <input
                    value={searchName}
                    onChange={(event) => setSearchName(event.target.value)}
                    placeholder="Nome"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-10 text-sm text-slate-700 shadow-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="flex flex-1 min-w-[320px] flex-wrap items-end gap-2">
                <div className="w-[170px] min-w-[140px]">
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">Data Início</label>
                  <DatePicker
                    value={startDateInput}
                    onChange={(value) => {
                      setStartDateInput(value)
                    }}
                    className="w-full"
                  />
                </div>

                <div className="w-40 min-w-[140px]">
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">Data Final</label>
                  <DatePicker
                    value={endDateInput}
                    onChange={(value) => {
                      setEndDateInput(value)
                    }}
                    className="w-full"
                  />
                </div>

                <div className="w-[170px] min-w-[140px]">
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">Equipe</label>
                  <Select
                    value={selectedTeam}
                    onChange={(value) => setSelectedTeam(String(value))}
                    options={[
                      { label: 'Selecione', value: '' },
                      ...teams.map((team) => ({ label: team.nome, value: team.id }))
                    ]}
                    placeholder="Selecione"
                    buttonClassName="min-h-[42px]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={applyFilters}
                className="rounded-xl border border-blue-600 bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
              >
                Pesquisar
              </button>
              <button className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-300">Filtros</button>
            </div>

            <GenericEditModal
              isOpen={registroModalRow !== null}
              title={registroModalRow !== null ? formatModalTitle(rows[registroModalRow].dias) : ''}
              onClose={handleCloseRegistroModal}
              onSubmit={handleSubmitRegistroModal}
              submitButtonText="Concluir"
              cancelButtonText="Cancelar"
            >
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {['ajustes', 'abono', 'folga'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRegistroModalType(type as 'ajustes' | 'abono' | 'folga')}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${registroModalType === type ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'}`}
                  >
                    {type === 'ajustes' ? 'Ajustes' : type === 'abono' ? 'Abono' : 'Folga'}
                  </button>
                ))}
              </div>

              <div className="mb-4 border rounded-2xl border-slate-200 p-3">
                <button
                  type="button"
                  onClick={handleAddPeriodo}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400"
                >
                  <span className="text-lg leading-none">+</span>
                  Adicionar período
                </button>
              </div>

              {registroModalPeriods.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 mb-4 md:grid-cols-2 justify-center">
                  {registroModalPeriods.map((period, index) => (
                    <div key={period.id} className="max-w-[320px] bg-white rounded-2xl border border-red-200 p-3 shadow-sm mx-auto">
                      <div className="flex items-center justify-between mb-3">
                        <div className="font-semibold text-slate-700 text-sm">Entrada {index + 1}</div>
                        <button
                          type="button"
                          onClick={() => handleRemovePeriodo(period.id)}
                          className="text-red-500 hover:text-red-600 text-sm"
                        >
                          🗑
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-medium uppercase tracking-wide text-slate-500">Data</label>
                          <input
                            type="text"
                            value={period.entradaData}
                            onChange={(e) => handleUpdatePeriodo(period.id, 'entradaData', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-red-300 bg-white px-2 py-1.5 text-xs text-slate-700 shadow-sm focus:border-red-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium uppercase tracking-wide text-slate-500">Hora</label>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={5}
                            placeholder="00:00"
                            value={period.entradaHora}
                            onChange={(e) => handleUpdatePeriodo(period.id, 'entradaHora', e.target.value)}
                            onBlur={(e) => handleBlurHoraPeriodo(period.id, 'entradaHora', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-red-300 bg-white px-2 py-1.5 text-xs text-slate-700 shadow-sm focus:border-red-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-3 text-sm font-semibold text-slate-700">Saída {index + 1}</div>

                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <label className="block text-[10px] font-medium uppercase tracking-wide text-slate-500">Data</label>
                          <input
                            type="text"
                            value={period.saidaData}
                            onChange={(e) => handleUpdatePeriodo(period.id, 'saidaData', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-red-300 bg-white px-2 py-1.5 text-xs text-slate-700 shadow-sm focus:border-red-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium uppercase tracking-wide text-slate-500">Hora</label>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={5}
                            placeholder="00:00"
                            value={period.saidaHora}
                            onChange={(e) => handleUpdatePeriodo(period.id, 'saidaHora', e.target.value)}
                            onBlur={(e) => handleBlurHoraPeriodo(period.id, 'saidaHora', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-red-300 bg-white px-2 py-1.5 text-xs text-slate-700 shadow-sm focus:border-red-400 focus:outline-none"
                          />
                        </div>
                      </div>
                      {registroModalPeriodErrors[period.id] ? (
                        <p className="mt-2 text-xs text-red-600">{registroModalPeriodErrors[period.id]}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium text-slate-700">
                  Motivo<span className="ml-1 text-red-500">*</span>
                </label>
                <Select
                  value={registroModalReason}
                  onChange={(value) => {
                    const nextValue = String(value)
                    setRegistroModalReason(nextValue)
                    if (registroModalReasonError) setRegistroModalReasonError(false)
                    if (nextValue !== 'Outro') {
                      setRegistroModalOtherReason('')
                      setRegistroModalOtherReasonError(false)
                    }
                  }}
                  options={registroModalReasonOptions.map((option) => ({ label: option.label, value: option.value }))}
                  buttonClassName={`w-full ${registroModalReasonError ? 'border border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100' : 'border border-slate-200 focus:border-blue-300 focus:ring-2 focus:ring-blue-100'}`}
                />
                {registroModalReasonError ? (
                  <p className="mt-1 text-xs text-red-600">O motivo é obrigatório.</p>
                ) : null}
              </div>

              {registroModalReason === 'Outro' ? (
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-slate-700">
                    Motivo<span className="ml-1 text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={registroModalOtherReason}
                    onChange={(event) => {
                      setRegistroModalOtherReason(event.target.value)
                      if (registroModalOtherReasonError) setRegistroModalOtherReasonError(false)
                    }}
                    className={`w-full rounded-xl bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none ${registroModalOtherReasonError ? 'border border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100' : 'border border-slate-200 focus:border-blue-300 focus:ring-2 focus:ring-blue-100'}`}
                    placeholder="Descreva o motivo"
                  />
                  {registroModalOtherReasonError ? (
                    <p className="mt-1 text-xs text-red-600">É obrigatório informar o motivo.</p>
                  ) : null}
                </div>
              ) : null}

              <div className="mb-4 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500">
                <div className="mb-3 text-blue-600 text-lg">📄</div>
                <div className="font-medium text-slate-700">Selecione um arquivo</div>
                <div className="text-sm text-slate-500">ou arraste aqui</div>
                <div className="mt-3">
                  <span className="rounded-full bg-white px-3 py-1 text-sm text-slate-700 border border-slate-200">Adicionar arquivo</span>
                </div>
                {registroModalFile ? (
                  <div className="mt-3 text-sm text-slate-600">Arquivo: {registroModalFile.name}</div>
                ) : null}
              </div>
            </GenericEditModal>

            <div className="mt-4 bg-gray-50 border rounded-lg p-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEmployeePage((prev) => Math.max(prev - 1, 0))}
                  disabled={employeePage === 0}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex-1 overflow-visible">
                  <div className="flex gap-2 whitespace-nowrap">
                    {filteredEmployees.slice(employeePage * 6, employeePage * 6 + 6).map((employee) => {
                      const initials = employee.nomeCompleto
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0].toUpperCase())
                        .join('')

                      return (
                        <button
                          key={employee.id}
                          onClick={() => setSelectedEmployeeId(employee.id)}
                          aria-pressed={selectedEmployeeId === employee.id}
                          className={`flex w-44 flex-shrink-0 items-center gap-3 px-3 py-2 min-h-[56px] rounded-xl border transition-all duration-200 ${selectedEmployeeId === employee.id ? 'border-sky-300 bg-sky-50 text-slate-900 shadow-md' : 'border-gray-200 bg-white text-slate-700 shadow-sm hover:-translate-y-0.5 hover:shadow-md'}`}
                        >
                          <span className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-semibold text-slate-700">
                            {initials || 'FN'}
                          </span>
                          <div className="min-w-0 text-left">
                            <div className="truncate text-sm font-medium leading-5 text-slate-700">{employee.nomeCompleto}</div>
                            <div className="truncate text-[11px] text-slate-500 leading-4">{employee.cargo || 'Cargo'}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEmployeePage((prev) => prev + 1)}
                  disabled={(employeePage + 1) * 6 >= filteredEmployees.length}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center font-semibold text-slate-700">
                  {selectedEmployee?.nomeCompleto
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0].toUpperCase())
                    .join('')}
                </div>
                <div>
                  <div className="font-semibold text-slate-700">{selectedEmployee?.nomeCompleto ?? 'Selecionar funcionário'}</div>
                  <div className="text-sm text-slate-500">{selectedEmployee?.cargo || 'Cargo'}</div>
                  {selectedEmployee?.turno ? (
                    <div className="text-xs text-slate-500">Turno: {selectedEmployee.turno}</div>
                  ) : null}
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="px-3 py-1 rounded-full bg-yellow-50 text-yellow-700 border">0 Ocorrências</span>
                  <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border">0 Faltas</span>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border">0 Abonos</span>
                  <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 border">0 Ajustes</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-sm text-red-600">Saldo do período: 00:00</div>
                <div className="text-sm text-gray-600 flex items-center gap-2"><MoreHorizontal /> Ações</div>
              </div>
            </div>

            <div className="mt-4 bg-white/30 backdrop-blur-sm border border-gray-200 rounded-lg overflow-auto">
              {/* Table with resizable columns using colgroup */}
              <div className="overflow-x-auto">
                <table
                  className="text-sm table-fixed border-collapse"
                  ref={(el) => { tableRef.current = el }}
                  style={{ width: colWidths && colWidths.length ? `${colWidths.reduce((s, w) => s + w, 0)}px` : undefined }}
                >
                  <colgroup>
                    {/** Generate cols based on headerLabels length */}
                    {headerLabels.map((_, i) => (
                      <col
                        key={i}
                        ref={(el) => (colRefs.current[i] = el)}
                        style={{ width: colWidths[i] ? `${colWidths[i]}px` : undefined }}
                      />
                    ))}
                  </colgroup>
                  <thead>
                    <tr className="bg-white/40">
                      {headerLabels.map((label, i) => (
                        <th key={i} className="relative px-3 py-2 border-b border-r border-gray-300 bg-gray-50 text-left text-slate-600">
                          <div className="select-none whitespace-nowrap">{label}</div>
                          <div
                            onMouseDown={(e) => startResize(e as any, i)}
                            onDoubleClick={(e) => { e.stopPropagation(); autoSize(i) }}
                            className="absolute top-0 right-0 h-full w-2 -mr-1 cursor-col-resize"
                            style={{ touchAction: 'none' }}
                          >
                            <div className="h-full w-px bg-gray-300 mx-auto" />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, rowIndex) => (
                      <tr key={rowIndex} className="bg-white/10 border-b border-gray-300 hover:bg-sky-100 transition-colors duration-150">
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{formatDias(r.dias)}</td>
                        <td
                          className="px-3 py-2 border-r border-gray-300 truncate relative text-slate-900"
                          onMouseEnter={() => setHoveredCell({row: rowIndex, col: 1})}
                          onMouseLeave={() => { if (!editingCell) setHoveredCell(null) }}
                        >
                          <div className={`pr-6 transition-opacity ${hoveredCell?.row === rowIndex && hoveredCell?.col === 1 ? 'opacity-0' : 'opacity-100'}`}>{r.registros}</div>
                          {(() => {
                            const st = computeRegistroStatus(r)
                            const cls = statusClassFor(st)
                            const title = statusLabelFor(st)
                            return (
                              <span title={title} className={`absolute right-2.5 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full shadow-sm ring-2 ring-white ${cls}`} />
                            )
                          })()}
                          <button
                            type="button"
                            onClick={() => handleOpenRegistroModal(rowIndex)}
                            disabled={!!editingCell}
                            className={`absolute left-1 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-600 transition ${editingCell || !hoveredCell || hoveredCell.row !== rowIndex || hoveredCell.col !== 1 ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100 pointer-events-auto'}`}
                            aria-label="Editar registro"
                          >
                            Editar registro
                          </button>
                        </td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.jornada}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-900">{r.ht}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.hn}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.he}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.hf}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.saldo}</td>
                        <td className="px-3 py-2 border-r border-gray-300 truncate text-slate-500">{r.incidentes}</td>
                        <td
                          className="px-3 py-2 relative min-w-0 text-slate-500"
                          onMouseEnter={() => setHoveredCell({row: rowIndex, col: 9})}
                          onMouseLeave={() => { if (!editingCell) setHoveredCell(null) }}
                        >
                          {editingCell && editingCell.row === rowIndex && editingCell.col === 9 ? (
                            <input
                              autoFocus
                              className="block w-full min-w-0 border rounded px-2 py-1 text-sm"
                              value={r.motivo}
                              onChange={(e) => {
                                const next = [...rows]
                                next[rowIndex] = { ...next[rowIndex], motivo: e.target.value }
                                setRows(next)
                              }}
                              onBlur={() => { setEditingCell(null); setHoveredCell(null) }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') { setEditingCell(null); setHoveredCell(null) }
                                if (e.key === 'Escape') { setEditingCell(null); setHoveredCell(null) }
                              }}
                            />
                          ) : (
                            <div className="flex items-center gap-2">
                              {r.motivo ? (
                                <>
                                  <span className={`truncate transition-opacity ${hoveredCell?.row === rowIndex && hoveredCell?.col === 9 ? 'opacity-0' : 'opacity-100'}`}>{r.motivo}</span>
                                  <button
                                    onClick={() => setEditingCell({row: rowIndex, col: 9})}
                                    disabled={!!editingCell}
                                    className={`absolute left-1 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-600 transition ${editingCell || !hoveredCell || hoveredCell.row !== rowIndex || hoveredCell.col !== 9 ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100 pointer-events-auto'}`}
                                    aria-label="Editar motivo"
                                  >
                                    Editar motivo
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => setEditingCell({row: rowIndex, col: 9})}
                                    disabled={!!editingCell}
                                    className={`absolute left-1 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-600 transition ${editingCell || !hoveredCell || hoveredCell.row !== rowIndex || hoveredCell.col !== 9 ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100 pointer-events-auto'}`}
                                    aria-label="Editar motivo"
                                  >
                                    Editar motivo
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlanilhaHorario
