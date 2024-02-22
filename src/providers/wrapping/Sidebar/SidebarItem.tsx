import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { WrapperIconSetter } from "@/components";
import { Tooltip } from "@nextui-org/react";
import { Link } from "react-router-dom";

import type { ISideBarItemProps } from "@/types";
import type { ReactElement, MouseEvent, MouseEventHandler } from "react";

function CommonChip({ route = "", active, alert, icon, isOpen, text }: ISideBarItemProps) {
  return (
    <Tooltip content={text} showArrow placement="right" as="li" offset={10} isDisabled={isOpen} color="primary">
      <Link
        to={route}
        unstable_viewTransition
        className={`relative flex items-center py-2 px-3 my-1 font-medium rounded-md cursor-pointer overflow-hidden transition-all group
            ${
              active
                ? "bg-gradient-to-tr from-indigo-200 to-indigo-100 text-primary"
                : "hover:bg-slate-900 dark:hover:bg-white hover:text-default"
            }`}
      >
        <WrapperIconSetter icon={icon} size={25} />
        <span className={`overflow-hidden transition-all duration-150 ${isOpen ? " w-52 ml-3 " : " w-0 hidden "}`}>
          {text}
        </span>

        {alert && <div className={`absolute right-2 w-2 h-2 rounded bg-white ${isOpen ? "" : " top-2 "}`} />}
      </Link>
    </Tooltip>
  );
}

export default function SidebarItem(props: ISideBarItemProps): ReactElement {
  const { icon, text, active, alert, isOpen, childs, lastOpened, handleChipClick } = props;

  function chipClick(e: MouseEvent) {
    e.stopPropagation();
    handleChipClick && handleChipClick();
  }

  return childs ? (
    <>
      <Tooltip content={text} showArrow placement="right" as="li" offset={10} isDisabled={isOpen} color="primary">
        <li
          className={`relative flex items-center py-2 px-3 my-1 font-medium overflow-hidden rounded-md cursor-pointer transition-all group
        ${
          active
            ? "bg-gradient-to-tr from-indigo-200 to-indigo-100 text-indigo-800"
            : "hover:bg-slate-900 dark:hover:bg-white hover:text-default"
        }`}
          onClick={chipClick}
        >
          <WrapperIconSetter icon={icon} size={25} />
          <span className={`overflow-hidden transition-all duration-150 ${isOpen ? "w-52 ml-3" : "w-0 hidden"}`}>
            {text}
          </span>

          {alert && <div className={`absolute right-2 w-2 h-2 rounded bg-white ${isOpen ? "" : "top-2"}`} />}

          {isOpen && <div className="transition-all">{lastOpened ? <CaretUp /> : <CaretDown />}</div>}
        </li>
      </Tooltip>

      <AnimatePresence>
        {lastOpened && isOpen && (
          <motion.div
            exit={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ul className="grid gap-2">
              {childs.map(({ title: st, icon: si, route: sr = "" }, k: number) => (
                <motion.li
                  key={k}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    damping: 20,
                    type: "spring",
                    stiffness: 260,
                    delay: (0.1 + k) / 10,
                  }}
                >
                  <Link key={k} to={sr} unstable_viewTransition>
                    <motion.div
                      className="px-6 py-1"
                      exit={{ opacity: 0 }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      onClick={handleChipClick as MouseEventHandler<HTMLDivElement>}
                    >
                      <div className="transition-all rounded-md hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-black">
                        <div className="inline-flex w-full gap-2 pl-4">
                          <WrapperIconSetter icon={si} size={21} className="my-1 " />
                          <p className="my-1">{st}</p>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  ) : (
    <CommonChip {...props} />
  );
}
