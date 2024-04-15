import { Select, SelectItem } from '@nextui-org/react'


interface Day {
    value: number;
    label: string
}

// Generar un array de años desde 1900 hasta 3000
const days: Day[] = [];

for (let day = 1; day <= 31; day++) {
    days.push({ value: day, label: String(day) });
}

const SelectDay = ({ label, setValue, name }: any) => {
    return (
        <Select variant="bordered" label={label} className="text-center"
            items={days ?? []}
            onChange={(e)=>{
                setValue(name, Number(e.target.value))
            }}>
            {(item) => <SelectItem key={item.value} onChange={(e) => {
                console.log(e)
            }}>{item.label}</SelectItem>}
        </Select>
    )
}

export default SelectDay