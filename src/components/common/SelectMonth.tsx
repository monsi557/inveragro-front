import { Select, SelectItem } from '@nextui-org/react'
import { t } from 'i18next'

const meses = [
    { label: 'Enero', value: 1 },
    { label: 'Febrero', value: 2 },
    { label: 'Marzo', value: 3 },
    { label: 'Abril', value: 4 },
    { label: 'Mayo', value: 5 },
    { label: 'Junio', value: 6 },
    { label: 'Julio', value: 7 },
    { label: 'Agosto', value: 8 },
    { label: 'Septiembre', value: 9 },
    { label: 'Octubre', value: 10 },
    { label: 'Noviembre', value: 11 },
    { label: 'Diciembre', value: 12 },
  ];

const SelectMonth = ({name, setValue}:any) => {
    return (
        <Select variant="bordered" label={t("select_month")} className="text-center"
        items={meses ?? []}
        onChange={(e)=>{
            setValue(name, Number(e.target.value))
        }}
        >
             {(item) => <SelectItem key={item.value}>{t(item.label)}</SelectItem>}
        </Select>
    )
}

export default SelectMonth