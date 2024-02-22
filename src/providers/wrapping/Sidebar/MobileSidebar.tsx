import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { WrapperIconSetter } from "@/components";
import { Link } from "react-router-dom";

import type { MouseEventHandler, ReactNode } from "react";
import type { IMobileSidebarProps } from "@/types";

export default function MobileSidebar(props: IMobileSidebarProps): ReactNode {
  const { isOpen, options = [], handle, lastOpened, handleChipClick } = props;

  return (
    <div className="block md:hidden">
      {isOpen && (
        <AnimatePresence>
          <motion.div
            transition={{ duration: 0.5 }}
            exit={{ opacity: 0, zIndex: 0 }}
            initial={{ opacity: 0, zIndex: 0 }}
            animate={{ opacity: 1, zIndex: 100 }}
            className="fixed right-0 w-full p-4 mt-16 border-t bg-background border-foreground"
          >
            <ul className="grid gap-2 mt-4">
              {options.map(({ icon, title, childs = [], route = "" }, k: number) => {
                const isLastOpened = lastOpened === k;
                return childs.length < 1 ? (
                  <motion.li
                    key={k}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      damping: 20,
                      type: "spring",
                      stiffness: 260,
                      delay: 0.1 + k / 10,
                    }}
                    className="w-full bg-primary rounded-xl"
                  >
                    <Link
                      key={k}
                      to={route}
                      onClick={handle as MouseEventHandler<HTMLAnchorElement>}
                      className="flex items-center w-full gap-2 p-2 rounded-xl"
                    >
                      <WrapperIconSetter icon={icon} size={24} />
                      <span className="flex gap-1 text-lg">{title}</span>
                    </Link>
                  </motion.li>
                ) : (
                  <div key={k}>
                    <motion.li
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        damping: 20,
                        type: "spring",
                        stiffness: 260,
                        delay: 0.1 + k / 10,
                      }}
                      key={k}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChipClick && handleChipClick(k);
                      }}
                      className="flex justify-between w-full gap-4 p-2 bg-primary rounded-xl"
                    >
                      <div className="flex gap-1 text-lg" key={k + 1}>
                        <WrapperIconSetter icon={icon} size={25} />
                        <span className="flex gap-1 text-lg">{title}</span>
                      </div>
                      {isOpen && (
                        <div className="transition-all">
                          {isLastOpened ? <CaretUp size={24} /> : <CaretDown size={24} />}
                        </div>
                      )}
                    </motion.li>
                    {isLastOpened && isOpen ? (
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
                                  <div className="transition-all rounded-md hover:bg-white hover:text-black">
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
                    ) : (
                      <></>
                    )}
                  </div>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
