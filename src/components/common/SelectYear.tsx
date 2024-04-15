import { Select, SelectItem } from '@nextui-org/react'
import { t } from 'i18next'

// Definir la interfaz Year para especificar el tipo de los objetos en el array
interface Year {
    value: number;
    label: string
}

// Generar un array de años desde 1900 hasta 3000
const years: Year[] = [];

for (let year = 1900; year <= 2100; year++) {
    years.push({ value: year, label: String(year) });
}


const SelectYear = ({ setValue, name }: any) => {
    return (
        <Select variant="bordered" label={t("select_year")} className="text-center"
            items={years ?? []}
            onChange={(e)=>{
                setValue(name, Number(e.target.value))
            }}>
            {(item) => <SelectItem key={item.value}>{item.label}</SelectItem>}
        </Select>
    )
}

export default SelectYear