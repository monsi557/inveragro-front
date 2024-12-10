import { At, Password, PaperPlaneTilt, IdentificationBadge, UserSwitch } from "@phosphor-icons/react";
import { Tab, Tabs, Card, Input, Image, Button, CardBody, CardHeader } from "@nextui-org/react";
import { type LoginFormType, useAppStore, LoginFormSchema } from "@/configs";
import { type ReactNode, useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, ForgotPassword } from "@/api/auth";
import { ShowPasswordToggle } from "@/components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function LoginPage(): ReactNode {
  // Hooks (G-Storage || React-Router-DOM || RHF)
  const nav = useNavigate();
  const { t } = useTranslation(["translation"]);
  const setUser = useAppStore((s) => s.setUser);
  const { register, handleSubmit, formState } = useForm<LoginFormType>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      password: "",
      email: "",
    },
  });

  // State
  // @ts-ignore
  const [CurrLogoIdx, setCurrLogoIdx] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selected, setSelected] = useState<any | null | undefined>("login");

  // Constants
  const totalClass = `flex flex-col items-center flex-auto min-w-0 duration-1000 log-img-8 bg-background sm:flex-row md:items-start sm:justify-center md:justify-start`;

  // Functions
  async function handleLog(data: LoginFormType): Promise<void> {
    setIsLoading(true);
    if (selected === "login") {
      toast.promise(LogIn(data), {
        success: (response) => {
          setIsLoading((_) => {
            if (response) {
              setUser({ ...{ ...response, JWT: "" } });
              // if (response.routes) {
              //   nav(response?.routes[0]?.Route?.route, { replace: true, });
              // } else {
                nav('/Home', { replace: true, });
              // }
            }
            return false;
          });
          return t("login_done");
        },
        error: (val: Error) => {
          setIsLoading(false);
          return val.message ? val.message : t("login_error");
        },
        loading: t("loading"),
      });
    } else {
      toast.promise(ForgotPassword(data), {
        loading: t("loading"),
        success: () => {
          setIsLoading((_) => false);
          return t("restore_done");
        },
        error: (val: Error) => {
          setIsLoading(false);
          return val.message ? val.message : t("restore_error");
        },
      });
    }
  }

  function showP(e: MouseEvent) {
    e.stopPropagation();
    setShowPassword((old) => !old);
  }

  // Effect
  useEffect(() => {
    const time = setInterval(() => {
      setCurrLogoIdx((old) => {
        const calc = (old + 1) % 7;
        return calc === 0 ? 1 : calc;
      });
    }, 10000);
    return () => clearInterval(time);
  }, []);

  return (
    <div className="relative flex min-h-screen">
      <div className={totalClass}>
        <div className="fixed inset-0 transition-opacity duration-200 bg-black bg-opacity-70" />
        {/* Left Side */}
        <div className="flex-col w-full p-6 md:flex md:items-center md:justify-center sm:w-auto md:h-full xl:w-full md:p-10 lg:p-10 sm:rounded-lg md:rounded-none">
          <div className="w-full max-w-md space-y-8">
            <Card className="max-w-full  shadow-2xl border-medium flex items-center transition-all">
              {/* Headers */}
              <CardHeader className="flex justify-center pt-4">
                <div className="flex flex-col justify-center gap-1">
                  <div className="flex justify-center">
                    <Image
                      src="/statics/logos/Inveragro.jpg"
                      alt="Company Logo Image"
                      loading="lazy"
                      height={280}
                      width={280}
                    />
                  </div>
                </div>
              </CardHeader>
              {/* Body */}
              <CardBody className="overflow-hidden">
                <Tabs
                  fullWidth
                  size="md"
                  color="primary"
                  aria-label="Tabs form"
                  selectedKey={selected}
                  isDisabled={isLoading}
                  onSelectionChange={setSelected}
                >
                  {/* Login Form */}
                  <Tab
                    title={
                      <div className="flex items-center space-x-2">
                        <IdentificationBadge size={20} />
                        <span>{t("log")}</span>
                      </div>
                    }
                    key="login"
                  >
                    <form className="flex flex-col gap-4" onSubmit={handleSubmit(handleLog)}>
                      <Input
                        size="lg"
                        isClearable
                        type="email"
                        label={t("log_email")}
                        isDisabled={isLoading}
                        {...register("email")}
                        labelPlacement="outside"
                        placeholder={t("email_hint")}
                        startContent={<At size={20} />}
                        errorMessage={formState.errors.email?.message}
                      />
                      <Input
                        size="lg"
                        isDisabled={isLoading}
                        labelPlacement="outside"
                        {...register("password")}
                        label={t("log_password")}
                        placeholder={t("password_hint")}
                        startContent={<Password size={20} />}
                        type={showPassword ? "text" : "password"}
                        errorMessage={formState.errors.password?.message}
                        endContent={<ShowPasswordToggle isSelected={showPassword} changeSelect={showP} />}
                      />
                      <Button
                        fullWidth
                        type="submit"
                        color="primary"
                        className="mt-6"
                        isLoading={isLoading}
                        endContent={<PaperPlaneTilt size={20} />}
                      >
                        {t("log")}
                      </Button>
                    </form>
                  </Tab>

                  {/* Forgot Password */}
                  <Tab
                    title={
                      <div className="flex items-center space-x-2">
                        <UserSwitch size={18} />
                        <span>{t("fgot")}</span>
                      </div>
                    }
                    key="forgot"
                  >
                    <form className="flex flex-col gap-4" onSubmit={handleSubmit(handleLog)}>
                      <Input
                        size="lg"
                        isClearable
                        type="email"
                        label={t("log_email")}
                        {...register("email")}
                        isDisabled={isLoading}
                        labelPlacement="outside"
                        placeholder={t("email_hint")}
                        startContent={<At size={20} />}
                      />

                      <Button
                        fullWidth
                        type="submit"
                        color="primary"
                        isLoading={isLoading}
                        endContent={<PaperPlaneTilt size={18} />}
                      >
                        {t("rpword")}
                      </Button>
                    </form>
                  </Tab>
                </Tabs>
              </CardBody>
            </Card>
          </div>
        </div>

        {/* Right Side  */}

        {/* <div className="relative items-center justify-center flex-auto hidden h-full p-10 overflow-hidden transition-all xl:w-3/5 md:flex">
          <h1 className="font-sans text-6xl font-bold">{t("login_adv")}</h1>
        </div> */}
      </div>
    </div>
  );
}
