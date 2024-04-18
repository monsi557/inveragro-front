import { Select, SelectItem } from '@nextui-org/react'
import { t } from 'i18next'

// Definir la interfaz Year para especificar el tipo de los objetos en el array
interface Year {
    value: number;
    label: string
}

// Generar un array de años desde 1900 hasta 3000
const years: Year[] = [];

for (let year = 1800; year <= 2050; year++) {
    years.push({ value: year, label: String(year) });
}


const SelectYear = ({ setValue, name, labelPlacement, value}: any) => {
    return (
        <Select variant="bordered" label={t("select_year")}  size="md" className="text-center"
            items={years ?? []}
            labelPlacement={labelPlacement ? labelPlacement : 'inside'}
          value={value ? value: ""}
            onChange={(e)=>{
                setValue(name, Number(e.target.value))
            }}>
            {(item) => <SelectItem key={item.value}>{item.label}</SelectItem>}
        </Select>
    )
}

export default SelectYear