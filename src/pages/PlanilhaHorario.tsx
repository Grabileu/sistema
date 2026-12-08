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

type PlanilhaPeriod = {
  id: string
  entradaData: string
  entradaHora: string
  saidaData: string
  saidaHora: string
}

type PlanilhaRecordType = 'ajustes' | 'abono' | 'folga'

type ShiftWeekDay = {
  mark: boolean
}

interface SavedPlanilhaRecord {
  employeeId: string
  date: string
  row: Record<string, string>
  type: PlanilhaRecordType
  reason: string
  otherReason: string
  periods: PlanilhaPeriod[]
}

const parseTimeMinutes = (value: string) => {
  const match = value.match(/^(\d{2}):(\d{2})$/)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

const isValidPartialTime = (value: string) => {
  const digits = value.replace(/\D/g, '')
  if (digits.length > 4) return false
  if (digits.length >= 2 && Number(digits.slice(0, 2)) > 23) return false
  if (digits.length >= 3 && Number(digits[2]) > 5) return false
  return true
}

const parseDateTimeMinutes = (dateValue: string, timeValue: string) => {
  const dateMatch = dateValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  const timeMinutes = parseTimeMinutes(timeValue)
  if (!dateMatch || timeMinutes === null) return null

  const day = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const year = Number(dateMatch[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null

  return Math.floor(date.getTime() / 60_000) + timeMinutes
}

const calculateWorkedMinutes = (periods: PlanilhaPeriod[]) =>
  periods.reduce((total, period) => {
    const start = parseDateTimeMinutes(period.entradaData, period.entradaHora)
    const end = parseDateTimeMinutes(period.saidaData, period.saidaHora)
    return start !== null && end !== null && end > start ? total + end - start : total
  }, 0)

const formatWorkedTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const parseDurationMinutes = (value: string | undefined) => {
  if (!value) return null
  const match = value.match(/^(\d+):([0-5]\d)$/)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

const formatBalance = (minutes: number) =>
  `${minutes < 0 ? '-' : '+'} ${formatWorkedTime(Math.abs(minutes))}`

const parseBalanceMinutes = (value: string) => {
  const match = value.match(/^([+-])\s*(\d+):([0-5]\d)$/)
  if (!match) return null
  const minutes = Number(match[2]) * 60 + Number(match[3])
  return match[1] === '-' ? -minutes : minutes
}

const balanceColorClass = (minutes: number | null) =>
  minutes === null || minutes === 0 ? 'text-slate-500' : minutes < 0 ? 'text-red-600' : 'text-green-600'

const calculateRowHours = (row: Record<string, string>, workedMinutes: number) => {
  const requiredMinutes = parseDurationMinutes(row.hn)
  if (requiredMinutes === null) {
    return {
      ...row,
      ht: formatWorkedTime(workedMinutes),
      he: row.he ?? '00:00',
      hf: row.hf ?? '00:00',
      saldo: row.saldo ?? formatBalance(0),
    }
  }

  const balanceMinutes = workedMinutes - requiredMinutes
  return {
    ...row,
    ht: formatWorkedTime(workedMinutes),
    he: formatWorkedTime(Math.max(balanceMinutes, 0)),
    hf: formatWorkedTime(Math.max(-balanceMinutes, 0)),
    saldo: formatBalance(balanceMinutes),
  }
}

const PlanilhaHorario: React.FC<PlanilhaHorarioProps> = ({ onNavigate, employees, teams = [] }) => {
  const headerLabels = [
    'Dias',
    'Registros',
    'Jornada prevista',
    'H.T.',
    'H.N.',
    'H.E.',
    'HE 50%',
    'HE 100%',
    'H.F.',
    'Saldo',
    'Incidentes',
    'Motivo',
  ]
  const headerDescriptions: Record<string, string> = {
    'H.T.': 'Horas Trabalhadas',
    'H.N.': 'Horas Necessárias',
    'H.E.': 'Horas Extras',
    'H.F.': 'Horas Faltantes',
  }
  const columnWidthRanges: Array<{ min: number; max: number }> = [
    { min: 88, max: 112 },
    { min: 220, max: 420 },
    { min: 220, max: 260 },
    { min: 58, max: 72 },
    { min: 58, max: 72 },
    { min: 58, max: 72 },
    { min: 72, max: 86 },
    { min: 78, max: 92 },
    { min: 58, max: 72 },
    { min: 68, max: 84 },
    { min: 85, max: 112 },
    { min: 80, max: 500 },
  ]
  const clampColumnWidth = (index: number, width: number) => {
    const range = columnWidthRanges[index] ?? { min: 60, max: 150 }
    return Math.min(range.max, Math.max(range.min, Math.round(width)))
  }
  const measureColumnWidth = (table: HTMLTableElement, index: number) => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas text measurement is unavailable.')

    let maxTextWidth = 0
    for (let rowIndex = 0; rowIndex < table.rows.length; rowIndex++) {
      const cell = table.rows[rowIndex].cells[index]
      if (!cell) continue
      const textElement = index === 1
        ? cell.querySelector<HTMLElement>('span[title]') ?? cell
        : cell
      const style = window.getComputedStyle(textElement)
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const text = textElement.getAttribute('title') ?? textElement.textContent ?? ''
      maxTextWidth = Math.max(maxTextWidth, context.measureText(text).width)
    }
    const contentSpacing = index === 1 ? 24 : index === 2 ? 40 : 16
    const measuredWidth = Math.ceil(maxTextWidth) + contentSpacing
    if (index === 1 || index === 2) {
      return Math.max(columnWidthRanges[index].min, measuredWidth)
    }
    return clampColumnWidth(index, measuredWidth)
  }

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
  const isDateAfterToday = (date: Date) => {
    const today = new Date()
    const selectedDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    return selectedDay > todayDate
  }
  const getPeriodValidationError = (period: PlanilhaPeriod) => {
    const entradaDate = parseDateFromString(period.entradaData)
    const saidaDate = parseDateFromString(period.saidaData)
    if (!entradaDate || !saidaDate) return 'Informe datas válidas.'
    if (isDateAfterToday(entradaDate) || isDateAfterToday(saidaDate)) return 'Não é permitido registrar datas posteriores a hoje.'
    if (parseTimeMinutes(period.entradaHora) === null || parseTimeMinutes(period.saidaHora) === null) {
      return 'Informe horários entre 00:00 e 23:59.'
    }

    const entrada = parseDateTimeMinutes(period.entradaData, period.entradaHora)
    const saida = parseDateTimeMinutes(period.saidaData, period.saidaHora)
    if (entrada === null || saida === null) return 'Informe datas e horários válidos.'
    if (saida <= entrada) return 'A saída deve ser posterior à entrada.'
    return null
  }
  const formatDayLabel = (date: Date) => `${weekdays[date.getDay()]} - ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}`
  const formatPeriodRange = (start: Date, end: Date) => {
    return `${pad2(start.getDate())}/${pad2(start.getMonth() + 1)}/${start.getFullYear()} - ${pad2(end.getDate())}/${pad2(end.getMonth() + 1)}/${end.getFullYear()}`
  }
  const createRowForDate = (date: Date) => ({
    data: formatInputDate(date),
    dias: formatDayLabel(date),
    registros: '-',
    jornada: '08:00 - 12:00 - 13:00 - 17:00',
    ht: '00:00',
    hn: '08:00',
    he: '00:00',
    he50: '00:00',
    he100: '00:00',
    hf: '08:00',
    saldo: formatBalance(-8 * 60),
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
  const [dateRangeError, setDateRangeError] = React.useState('')
  const [colWidths, setColWidths] = React.useState<number[]>(() =>
    [100, 220, 220, 72, 72, 72, 86, 92, 72, 84, 112, 150]
  )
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
  const [registroModalHe50, setRegistroModalHe50] = React.useState('')
  const [registroModalHe100, setRegistroModalHe100] = React.useState('')
  const [registroModalOvertimeError, setRegistroModalOvertimeError] = React.useState('')
  const [registroModalReasonOptions] = React.useState<Array<{ label: string; value: string }>>([
    { label: 'Selecione', value: '' },
    { label: 'Esqueci de registrar', value: 'Esqueci de registrar' },
    { label: 'Sem internet no momento do ponto', value: 'Sem internet no momento do ponto' },
    { label: 'Outro', value: 'Outro' },
  ])
  const [registroModalFile, setRegistroModalFile] = React.useState<File | null>(null)
  const [registroModalPeriods, setRegistroModalPeriods] = React.useState<PlanilhaPeriod[]>([])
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
  const selectedShiftWeek = React.useMemo(() => {
    if (!selectedEmployee?.turno) return null
    const stored = localStorage.getItem('turnos')
    const shifts = stored ? JSON.parse(stored) as Array<{ nome: string; semana?: ShiftWeekDay[] }> : []
    return shifts.find((shift) => shift.nome === selectedEmployee.turno)?.semana ?? null
  }, [selectedEmployee?.turno])
  const [hoveredCell, setHoveredCell] = React.useState<{row: number; col: number} | null>(null)
  const [editingCell, setEditingCell] = React.useState<{row: number; col: number} | null>(null)
  const readSavedPlanilhaRecords = (): SavedPlanilhaRecord[] => {
    const stored = localStorage.getItem('planilha_horario_registros')
    return stored ? JSON.parse(stored) as SavedPlanilhaRecord[] : []
  }

  const savePlanilhaRecord = (
    employeeId: string,
    row: Record<string, string>,
    details?: Partial<Pick<SavedPlanilhaRecord, 'type' | 'reason' | 'otherReason' | 'periods'>>
  ) => {
    const records = readSavedPlanilhaRecords()
    const index = records.findIndex((record) => record.employeeId === employeeId && record.date === row.data)
    const previous = index >= 0 ? records[index] : undefined
    const nextRecord: SavedPlanilhaRecord = {
      employeeId,
      date: row.data,
      row,
      type: details?.type ?? previous?.type ?? 'ajustes',
      reason: details?.reason ?? previous?.reason ?? '',
      otherReason: details?.otherReason ?? previous?.otherReason ?? '',
      periods: details?.periods ?? previous?.periods ?? [],
    }

    if (index >= 0) {
      records[index] = nextRecord
    } else {
      records.push(nextRecord)
    }

    localStorage.setItem('planilha_horario_registros', JSON.stringify(records))
  }

  React.useLayoutEffect(() => {
    const baseRows = buildRowsBetweenDates(startDate, endDate)
    if (!selectedEmployee) {
      setRows(baseRows)
      return
    }

    const savedByDate = new Map(
      readSavedPlanilhaRecords()
        .filter((record) => record.employeeId === selectedEmployee.id)
        .map((record) => {
          const workedMinutes = calculateWorkedMinutes(record.periods)
          return [record.date, calculateRowHours(record.row, workedMinutes)] as const
        })
    )
    setRows(baseRows.map((row) => {
      const date = parseDateFromString(row.data)
      const shiftDay = date ? selectedShiftWeek?.[date.getDay()] : undefined
      const isRestDay = Boolean(shiftDay && !shiftDay.mark)
      const mergedRow: Record<string, string> = { ...row, ...savedByDate.get(row.data), data: row.data }
      const scheduledRow: Record<string, string> = isRestDay
        ? { ...mergedRow, jornada: 'Folga', hn: '00:00' }
        : mergedRow
      const workedMinutes = parseDurationMinutes(scheduledRow.ht ?? '00:00') ?? 0
      return calculateRowHours(scheduledRow, workedMinutes)
    }))
  }, [startDate, endDate, selectedEmployee?.id, selectedShiftWeek])

  const isAbsenceRow = (row: Record<string, string>) => {
    const date = parseDateFromString(row.data)
    if (!date || isDateAfterToday(date) || date.toDateString() === new Date().toDateString()) return false

    const workedMinutes = parseDurationMinutes(row.ht)
    const requiredMinutes = parseDurationMinutes(row.hn)
    const incident = row.incidentes?.trim().toLowerCase()
    if (incident === 'abono' || incident === 'folga') return false
    if (incident === 'falta') return true

    return Boolean(
      workedMinutes === 0 &&
      requiredMinutes !== null &&
      requiredMinutes > 0 &&
      row.registros === '-'
    )
  }

  const startXRef = React.useRef<number>(0)
  const startWidthsRef = React.useRef<number[]>([])
  const resizingIndexRef = React.useRef<number | null>(null)

  const onMouseMove = (ev: MouseEvent) => {
    const idx = resizingIndexRef.current
    if (idx === null) return
    const delta = ev.clientX - startXRef.current
    const next = [...startWidthsRef.current]
    next[idx] = clampColumnWidth(idx, startWidthsRef.current[idx] + delta)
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
      }
    }, 60_000)
    return () => clearInterval(interval)
  }, [currentDate, startDate])

  React.useEffect(() => {
    // initialize widths after first paint
    const raf = requestAnimationFrame(() => {
      const table = tableRef.current
      if (!table) return
      const n = headerLabels.length
      const measuredWidths = Array.from({ length: n }, (_, index) => measureColumnWidth(table, index))

      try {
        const raw = localStorage.getItem('planilha_col_widths')
        if (raw) {
          const parsed = JSON.parse(raw) as number[]
          if (Array.isArray(parsed) && parsed.length === headerLabels.length) {
            setColWidths(parsed.map((width, index) => clampColumnWidth(index, width)))
            return
          }
        }
      } catch {}

      setColWidths(measuredWidths)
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

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const table = tableRef.current
      if (!table) return
      const motivoWidth = measureColumnWidth(table, 11)
      setColWidths((previous) => {
        if (previous.length !== headerLabels.length) return previous
        const next = [...previous]
        next[11] = motivoWidth
        return next
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [rows])

  const autoSize = React.useCallback((index: number) => {
    const table = tableRef.current
    if (!table) return

    const desired = measureColumnWidth(table, index)
    setColWidths((prev) => {
      const next = [...prev]
      next[index] = desired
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
    const row = rows[rowIndex]
    const savedRecord = selectedEmployee
      ? readSavedPlanilhaRecords().find((record) => record.employeeId === selectedEmployee.id && record.date === row.data)
      : undefined
    setRegistroModalRow(rowIndex)
    setRegistroModalType(savedRecord?.type ?? 'ajustes')
    setRegistroModalReason(savedRecord?.reason ?? '')
    setRegistroModalOtherReason(savedRecord?.otherReason ?? '')
    setRegistroModalReasonError(false)
    setRegistroModalOtherReasonError(false)
    setRegistroModalPeriodErrors({})
    setRegistroModalHe50(savedRecord?.row.he50 ?? '')
    setRegistroModalHe100(savedRecord?.row.he100 ?? '')
    setRegistroModalOvertimeError('')
    setRegistroModalFile(null)
    setRegistroModalPeriods(savedRecord?.periods ?? [])
    setHoveredCell(null)
    setEditingCell(null)
  }

  const handleCloseRegistroModal = () => {
    setRegistroModalRow(null)
    setRegistroModalReasonError(false)
    setRegistroModalOtherReasonError(false)
    setRegistroModalPeriodErrors({})
    setRegistroModalOvertimeError('')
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

    const invalidPeriod = registroModalPeriods.find((period) => getPeriodValidationError(period) !== null)

    if (invalidPeriod) {
      setRegistroModalPeriodErrors((prev) => ({
        ...prev,
        [invalidPeriod.id]: getPeriodValidationError(invalidPeriod) ?? 'Informe datas e horários válidos.'
      }))
      return
    }

    const he50Minutes = registroModalType === 'ajustes' && registroModalHe50.trim()
      ? parseDurationMinutes(registroModalHe50)
      : 0
    const he100Minutes = registroModalType === 'ajustes' && registroModalHe100.trim()
      ? parseDurationMinutes(registroModalHe100)
      : 0
    if (he50Minutes === null || he100Minutes === null) {
      setRegistroModalOvertimeError('Informe durações válidas no formato HH:MM.')
      return
    }

    if (registroModalRow === null) {
      handleCloseRegistroModal()
      return
    }

    const currentRow = rows[registroModalRow]
    const calculatedRow = calculateRowHours(currentRow, calculateWorkedMinutes(registroModalPeriods))
    const availableOvertimeMinutes = parseDurationMinutes(calculatedRow.he) ?? 0
    const classifiedMinutes = registroModalType === 'ajustes' ? he50Minutes + he100Minutes : 0
    if (classifiedMinutes > availableOvertimeMinutes) {
      setRegistroModalOvertimeError('A soma das classificações não pode exceder as horas extras apuradas.')
      return
    }

    const reasonText = registroModalReason === 'Outro'
      ? `Outro: ${registroModalOtherReason.trim()}`
      : registroModalReason

    const workedMinutes = calculateWorkedMinutes(registroModalPeriods)
    const periodText = registroModalPeriods
      .flatMap((period) => [period.entradaHora, period.saidaHora])
      .filter(Boolean)
      .join(' - ')

    const updatedRow = calculateRowHours({
      ...currentRow,
      motivo: reasonText,
      registros: periodText || '-',
      incidentes: registroModalType === 'abono' ? 'Abono' : registroModalType === 'folga' ? 'Folga' : 'Ajuste',
      he50: registroModalType === 'ajustes' ? formatWorkedTime(he50Minutes) : '00:00',
      he100: registroModalType === 'ajustes' ? formatWorkedTime(he100Minutes) : '00:00',
    }, workedMinutes)
    const nextRows = [...rows]
    nextRows[registroModalRow] = updatedRow
    if (selectedEmployee) {
      savePlanilhaRecord(selectedEmployee.id, updatedRow, {
        type: registroModalType,
        reason: registroModalReason,
        otherReason: registroModalOtherReason,
        periods: registroModalPeriods,
      })
    }
    setRows(nextRows)

    handleCloseRegistroModal()
  }

  const handleAddPeriodo = () => {
    setRegistroModalPeriods((prev) => [
      ...prev,
      {
        id: `period-${Date.now()}`,
        entradaData: registroModalRow !== null ? rows[registroModalRow]?.data ?? formatInputDate(new Date()) : formatInputDate(new Date()),
        entradaHora: '',
        saidaData: registroModalRow !== null ? rows[registroModalRow]?.data ?? formatInputDate(new Date()) : formatInputDate(new Date()),
        saidaHora: '',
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
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }

  const handleUpdatePeriodo = (id: string, field: string, value: string) => {
    const normalizedValue = field === 'entradaHora' || field === 'saidaHora'
      ? formatTimeInput(value)
      : value

    if (
      (field === 'entradaHora' || field === 'saidaHora') &&
      !isValidPartialTime(normalizedValue)
    ) {
      setRegistroModalPeriodErrors((prev) => ({
        ...prev,
        [id]: 'Horário inválido. Use valores entre 00:00 e 23:59.',
      }))
      return
    }

    setRegistroModalPeriods((prev) => prev.map((period) => period.id === id ? { ...period, [field]: normalizedValue } : period))
    setRegistroModalPeriodErrors((prev) => {
      const currentPeriod = registroModalPeriods.find((period) => period.id === id)
      if (!currentPeriod) return prev
      const updatedPeriod = { ...currentPeriod, [field]: normalizedValue }
      const entradaDate = parseDateFromString(updatedPeriod.entradaData)
      const saidaDate = parseDateFromString(updatedPeriod.saidaData)
      const hasFutureDate =
        (entradaDate !== null && isDateAfterToday(entradaDate)) ||
        (saidaDate !== null && isDateAfterToday(saidaDate))
      const next = { ...prev }
      if (hasFutureDate) {
        next[id] = 'Não é permitido registrar datas posteriores a hoje.'
      } else {
        delete next[id]
      }
      return next
    })
  }

  const handleBlurHoraPeriodo = (id: string, field: 'entradaHora' | 'saidaHora', value: string) => {
    const normalizedValue = normalizeTimeOnBlur(value)
    setRegistroModalPeriods((prev) => prev.map((period) => period.id === id ? { ...period, [field]: normalizedValue } : period))
    const currentPeriod = registroModalPeriods.find((period) => period.id === id)
    if (!currentPeriod) return

    const validationError = getPeriodValidationError({ ...currentPeriod, [field]: normalizedValue })
    setRegistroModalPeriodErrors((prev) => {
      if (validationError) return { ...prev, [id]: validationError }
      const next = { ...prev }
      delete next[id]
      return next
    })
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

    if ((parsedStart && isDateAfterToday(parsedStart)) || (parsedEnd && isDateAfterToday(parsedEnd))) {
      setDateRangeError('Não é permitido selecionar datas posteriores a hoje.')
      return
    }

    if (parsedStart && parsedEnd) {
      const normalizedStart = new Date(parsedStart.getFullYear(), parsedStart.getMonth(), parsedStart.getDate())
      const normalizedEnd = new Date(parsedEnd.getFullYear(), parsedEnd.getMonth(), parsedEnd.getDate())
      setStartDate(normalizedStart)
      setEndDate(normalizedEnd)
    }

    setDateRangeError('')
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
  const periodBalanceMinutes = rows.reduce((total, row) => {
    const workedMinutes = parseDurationMinutes(row.ht)
    const requiredMinutes = parseDurationMinutes(row.hn)
    return workedMinutes === null || requiredMinutes === null
      ? total
      : total + workedMinutes - requiredMinutes
  }, 0)
  const overtimeCategoryTotals = rows.reduce(
    (totals, row) => ({
      he50: totals.he50 + (parseDurationMinutes(row.he50) ?? 0),
      he100: totals.he100 + (parseDurationMinutes(row.he100) ?? 0),
    }),
    { he50: 0, he100: 0 }
  )
  const modalAvailableOvertimeMinutes = registroModalRow === null
    ? 0
    : parseDurationMinutes(
      calculateRowHours(rows[registroModalRow], calculateWorkedMinutes(registroModalPeriods)).he
    ) ?? 0
  const rowCounts = rows.reduce(
    (counts, row) => {
      const isAbsence = isAbsenceRow(row) || row.incidentes === 'Falta'
      const incident = row.incidentes?.trim().toLowerCase()

      if (isAbsence) counts.faltas += 1
      if (incident === 'abono') counts.abonos += 1
      if (incident === 'ajuste' || incident === 'ajustes') counts.ajustes += 1

      return counts
    },
    { faltas: 0, abonos: 0, ajustes: 0 }
  )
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
                    maxDate={new Date()}
                    error={Boolean(dateRangeError)}
                    onChange={(value) => {
                      setStartDateInput(value)
                      setDateRangeError('')
                    }}
                    className="w-full"
                  />
                </div>

                <div className="w-40 min-w-[140px]">
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">Data Final</label>
                  <DatePicker
                    value={endDateInput}
                    maxDate={new Date()}
                    error={Boolean(dateRangeError)}
                    onChange={(value) => {
                      setEndDateInput(value)
                      setDateRangeError('')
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
              {dateRangeError ? <p className="w-full text-xs text-red-600">{dateRangeError}</p> : null}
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

              {registroModalType === 'ajustes' ? (
                <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="mb-1 text-sm font-semibold text-slate-700">Classificação de horas extras</div>
                  <p className="mb-3 text-xs text-slate-600">
                    Opcional. H.E. apurada: {formatWorkedTime(modalAvailableOvertimeMinutes)}. O restante ficará sem classificação.
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-medium text-slate-600">
                      HE 50% (HH:MM)
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="00:00"
                        value={registroModalHe50}
                        onChange={(event) => {
                          setRegistroModalHe50(event.target.value)
                          setRegistroModalOvertimeError('')
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    <label className="text-xs font-medium text-slate-600">
                      HE 100% (HH:MM)
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="00:00"
                        value={registroModalHe100}
                        onChange={(event) => {
                          setRegistroModalHe100(event.target.value)
                          setRegistroModalOvertimeError('')
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                  </div>
                  {registroModalOvertimeError ? (
                    <p className="mt-2 text-xs text-red-600">{registroModalOvertimeError}</p>
                  ) : null}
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
                  <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border">{rowCounts.faltas} Faltas</span>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border">{rowCounts.abonos} Abonos</span>
                  <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 border">{rowCounts.ajustes} Ajustes</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className={`text-sm ${balanceColorClass(periodBalanceMinutes)}`}>
                  Saldo do período: {formatBalance(periodBalanceMinutes)}
                </div>
                <div className="text-sm text-slate-600">
                  HE 50%: {formatWorkedTime(overtimeCategoryTotals.he50)} · HE 100%: {formatWorkedTime(overtimeCategoryTotals.he100)}
                </div>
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
                        <th key={i} className="relative px-2 py-2 border-b border-r border-gray-300 bg-gray-50 text-left text-slate-600">
                          <div className="select-none whitespace-nowrap" title={headerDescriptions[label]}>
                            {label}
                          </div>
                          <div
                            onMouseDown={(e) => startResize(e as any, i)}
                            onDoubleClick={(e) => { e.stopPropagation(); autoSize(i) }}
                            className="absolute top-0 right-0 z-20 h-full w-3 -mr-1.5 cursor-col-resize"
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
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{formatDias(r.dias)}</td>
                        <td
                          className="pl-3 pr-1 py-2 border-r border-gray-300 relative text-slate-900"
                          onMouseEnter={() => setHoveredCell({row: rowIndex, col: 1})}
                          onMouseLeave={() => { if (!editingCell) setHoveredCell(null) }}
                        >
                          <div className={`flex min-w-0 items-center gap-0.5 transition-opacity ${hoveredCell?.row === rowIndex && hoveredCell?.col === 1 ? 'opacity-0' : 'opacity-100'}`}>
                            <span title={r.registros} className="min-w-0 flex-1 whitespace-nowrap">{r.registros}</span>
                            {(() => {
                              const st = computeRegistroStatus(r)
                              const cls = statusClassFor(st)
                              const title = statusLabelFor(st)
                              return <span title={title} className={`h-1.5 w-1.5 shrink-0 rounded-full shadow-sm ring-1 ring-white ${cls}`} />
                            })()}
                          </div>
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
                        <td className="px-2 py-2 border-r border-gray-300 whitespace-nowrap text-slate-500">{r.jornada}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-900">{r.ht}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{r.hn}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{r.he}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{r.he50 || '00:00'}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{r.he100 || '00:00'}</td>
                        <td className="px-2 py-2 border-r border-gray-300 truncate text-slate-500">{r.hf}</td>
                        <td className={`px-2 py-2 border-r border-gray-300 truncate ${balanceColorClass(parseBalanceMinutes(r.saldo))}`}>{r.saldo}</td>
                        <td className={`px-2 py-2 border-r border-gray-300 truncate ${isAbsenceRow(r) ? 'font-medium text-red-600' : 'text-slate-500'}`}>
                          {isAbsenceRow(r) ? 'Falta' : r.incidentes}
                        </td>
                        <td
                          className="px-2 py-2 relative min-w-0 text-slate-500"
                          onMouseEnter={() => setHoveredCell({row: rowIndex, col: 11})}
                          onMouseLeave={() => { if (!editingCell) setHoveredCell(null) }}
                        >
                          {editingCell && editingCell.row === rowIndex && editingCell.col === 11 ? (
                            <input
                              autoFocus
                              className="block w-full min-w-0 border rounded px-2 py-1 text-sm"
                              value={r.motivo}
                              onChange={(e) => {
                                const next = [...rows]
                                next[rowIndex] = { ...next[rowIndex], motivo: e.target.value }
                                if (selectedEmployee) {
                                  savePlanilhaRecord(selectedEmployee.id, next[rowIndex])
                                }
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
                                  <span className={`truncate transition-opacity ${hoveredCell?.row === rowIndex && hoveredCell?.col === 11 ? 'opacity-0' : 'opacity-100'}`}>{r.motivo}</span>
                                  <button
                                    onClick={() => setEditingCell({row: rowIndex, col: 11})}
                                    disabled={!!editingCell}
                                    className={`absolute left-1 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-600 transition ${editingCell || !hoveredCell || hoveredCell.row !== rowIndex || hoveredCell.col !== 11 ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100 pointer-events-auto'}`}
                                    aria-label="Editar motivo"
                                  >
                                    Editar motivo
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => setEditingCell({row: rowIndex, col: 11})}
                                    disabled={!!editingCell}
                                    className={`absolute left-1 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-600 transition ${editingCell || !hoveredCell || hoveredCell.row !== rowIndex || hoveredCell.col !== 11 ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100 pointer-events-auto'}`}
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
