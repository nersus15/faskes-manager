import { ActionButton, FormInput } from '../atoms'

interface ProvisionItemRowProps {
  item: { type: string; code: string; system: string; display: string }
  index: number
  onUpdate: (index: number, field: string, value: string) => void
  onRemove: (index: number) => void
}

export function ProvisionItemRow({ item, index, onUpdate, onRemove }: ProvisionItemRowProps) {
  return (
    <div className="row g-2 mb-2 align-items-end">
      <div className="col-md-3">
        <select
          className="form-select"
          value={item.type}
          onChange={(e) => onUpdate(index, 'type', e.target.value)}
        >
          <option value="actor_rule">Actor Rule</option>
          <option value="action">Action</option>
          <option value="security_label">Security Label</option>
          <option value="purpose">Purpose</option>
          <option value="class">Class</option>
          <option value="code">Code</option>
        </select>
      </div>
      <div className="col-md-3">
        <FormInput
          label=""
          value={item.code}
          onChange={(v) => onUpdate(index, 'code', v)}
          placeholder="Code"
        />
      </div>
      <div className="col-md-3">
        <FormInput
          label=""
          value={item.system}
          onChange={(v) => onUpdate(index, 'system', v)}
          placeholder="System"
        />
      </div>
      <div className="col-md-3">
        <FormInput
          label=""
          value={item.display}
          onChange={(v) => onUpdate(index, 'display', v)}
          placeholder="Display"
        />
      </div>
      <div className="col-md-12 text-end">
        <ActionButton onClick={() => onRemove(index)} variant="outline-danger" size="sm">
          Remove
        </ActionButton>
      </div>
    </div>
  )
}

interface InfoCardProps {
  title: string
  children: React.ReactNode
}

export function InfoCard({ title, children }: InfoCardProps) {
  return (
    <div className="card mb-4">
      <div className="card-header">
        <h5 className="mb-0">{title}</h5>
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  )
}