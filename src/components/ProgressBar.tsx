type Props = {
  value: number
  color?: string
  height?: string
}

export default function ProgressBar({ value, color = 'bg-indigo-500', height = 'h-2' }: Props) {
  const pct = Math.min(100, Math.max(0, value))
  return (
    <div className={`w-full bg-gray-100 rounded-full ${height}`}>
      <div
        className={`${color} ${height} rounded-full transition-all duration-300`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
