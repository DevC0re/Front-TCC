import { Button } from "../../../components/Button"
import { Input } from "../../../components/Input"
import s from "./ResetPasswordPage.module.scss"
import { useState } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { resetPassword } from "../../../service/authService"

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 16;

/** Recuperação de senha — etapa 3: redefinir senha com `resetToken`. */
export function ResetPassword() {
    const navigate = useNavigate();

    const [novaSenha, setNovaSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (loading) return;
        setError("");

        const resetToken = sessionStorage.getItem("resetToken");
        if (!resetToken) {
            setError("Token de redefinição não encontrado. Reinicie a recuperação de senha.");
            return;
        }

        if (novaSenha.length < MIN_PASSWORD || novaSenha.length > MAX_PASSWORD) {
            setError(`A senha deve ter entre ${MIN_PASSWORD} e ${MAX_PASSWORD} caracteres.`);
            return;
        }

        if (novaSenha !== confirmacao) {
            setError("As senhas não coincidem.");
            return;
        }

        try {
            setLoading(true);
            await resetPassword({ resetToken, novaSenha });

            sessionStorage.removeItem("resetToken");
            sessionStorage.removeItem("resetEmail");
            navigate("/", { state: { message: "Senha redefinida. Entre novamente com sua nova senha." } });
        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 410) {
                    setError("Token expirado. Reinicie a recuperação de senha.");
                } else if (error.response?.status === 400) {
                    setError("Dados inválidos. Verifique a senha.");
                } else {
                    setError("Não foi possível redefinir a senha. Tente novamente.");
                }
            } else {
                setError("Erro inesperado.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={s.body}>
            <div className={s.content}>
                <form className={s.form} onSubmit={handleSubmit} noValidate>
                    <div className={s.texts}>
                        <h1>Nova senha</h1>
                        <p>Digite sua nova senha. Você precisará entrar novamente após a redefinição.</p>
                    </div>
                    <div className={s.form}>
                        <label htmlFor="nova-senha">Nova senha</label>
                        <Input
                            id="nova-senha"
                            className={s.input}
                            placeholder="*********"
                            variant="password"
                            value={novaSenha}
                            onChange={(e) => setNovaSenha(e.target.value)}
                        />
                        <label htmlFor="confirmar-senha">Confirme sua senha</label>
                        <Input
                            id="confirmar-senha"
                            className={s.input}
                            placeholder="*********"
                            variant="password"
                            value={confirmacao}
                            onChange={(e) => setConfirmacao(e.target.value)}
                        />
                        {error && <p className={s.error}>{error}</p>}
                    </div>
                    <div className={s.button}>
                        <Button type="submit" loading={loading} loadingText="Salvando...">
                            Redefinir senha
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}