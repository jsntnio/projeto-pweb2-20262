import { useEffect, useState, useRef, type FormEvent, type ChangeEvent } from 'react'
import { Input } from '../Input'
import { Select } from '../Select'
import { Button } from '../Button'
import { FormField } from '../FormField'
import { Loading } from '../Loading'
import { anuncioDetalheApi } from '../../api/anuncioDetalhe'
import type {
    Anuncio,
    Categoria,
    Modalidade,
    EstadoConservacao,
    OpcaoEstadoConservacao,
    NovoAnuncioPayload,
    EdicaoAnuncioPayload,
} from '../../types'
import styles from './FormAnuncio.module.css'

interface FotoFormulario {
    id?: number
    arquivo?: File
    url: string
}

interface FormAnuncioProps {
    anuncio?: Anuncio
    carregando: boolean
    erro: string | null
    onSalvar: (dados: NovoAnuncioPayload | EdicaoAnuncioPayload) => Promise<void>
    onCancelar: () => void
}

export function FormAnuncio({
    anuncio,
    carregando,
    erro,
    onSalvar,
    onCancelar,
}: FormAnuncioProps) {
    const [titulo, setTitulo] = useState(anuncio?.titulo ?? '')
    const [descricao, setDescricao] = useState(anuncio?.descricao ?? '')
    const [modalidade, setModalidade] = useState<Modalidade>(anuncio?.modalidade ?? 'venda')
    const [preco, setPreco] = useState(anuncio?.preco?.toString() ?? '')
    const [categoriaId, setCategoriaId] = useState(anuncio?.categoria.id.toString() ?? '')
    const [estadoConservacao, setEstadoConservacao] = useState<EstadoConservacao | ''>(
        anuncio?.estadoConservacao ?? ''
    )
    const [localEntrega, setLocalEntrega] = useState(anuncio?.localEntrega ?? '')

    const [categorias, setCategorias] = useState<Categoria[]>([])
    const [estados, setEstados] = useState<OpcaoEstadoConservacao[]>([])
    const [carregandoListas, setCarregandoListas] = useState(true)
    const [erroListas, setErroListas] = useState<string | null>(null)
    const [erroFormulario, setErroFormulario] = useState<string | null>(null)

    const [fotos, setFotos] = useState<FotoFormulario[]>(
        anuncio?.fotos.map((foto) => ({
            id: foto.id,
            url: foto.url,
        })) ?? []
    )

    const [capaIndice, setCapaIndice] = useState(
        Math.max(0, anuncio?.fotos.findIndex((foto) => foto.capa) ?? 0)
    )

    const urlsCriadas = useRef<string[]>([])

    useEffect(() => {
        Promise.all([
            anuncioDetalheApi.listarCategorias(),
            anuncioDetalheApi.listarEstadosConservacao(),
        ])
            .then(([categorias, estados]) => {
                setCategorias(categorias)
                setEstados(estados)
            })
            .catch(() => setErroListas('Erro ao carregar os campos do anúncio.'))
            .finally(() => setCarregandoListas(false))
    }, [])

    useEffect(() => {
        return () => {
            urlsCriadas.current.forEach((url) => URL.revokeObjectURL(url))
        }
    }, [])

    function adicionarFotos(e: ChangeEvent<HTMLInputElement>) {
        const arquivos = Array.from(e.target.files ?? [])

        e.target.value = ''

        if (!arquivos.length) return

        if (fotos.length + arquivos.length > 10) {
            setErroFormulario('Você pode adicionar no máximo 10 fotos.')
            return
        }

        const formatos = ['image/jpeg', 'image/png', 'image/webp']

        if (arquivos.some((arquivo) => !formatos.includes(arquivo.type))) {
            setErroFormulario('Selecione imagens JPEG, PNG ou WebP.')
            return
        }

        if (arquivos.some((arquivo) => arquivo.size > 5 * 1024 * 1024)) {
            setErroFormulario('Cada foto deve ter no máximo 5 MB.')
            return
        }

        const novasFotos = arquivos.map((arquivo) => {
            const url = URL.createObjectURL(arquivo)

            urlsCriadas.current.push(url)

            return {
                arquivo,
                url,
            }
        })

        setFotos((atuais) => [...atuais, ...novasFotos])
        setErroFormulario(null)
    }

    function removerFoto(indice: number) {
        const foto = fotos[indice]

        if (foto.arquivo) {
            URL.revokeObjectURL(foto.url)
        }

        setFotos((atuais) => atuais.filter((_, i) => i !== indice))

        if (indice === capaIndice) {
            setCapaIndice(0)
        } else if (indice < capaIndice) {
            setCapaIndice(capaIndice - 1)
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErroFormulario(null)

        if (!titulo.trim() || !descricao.trim() || !localEntrega.trim()) {
            setErroFormulario('Preencha todos os campos obrigatórios.')
            return
        }

        if (!categoriaId || !estadoConservacao) {
            setErroFormulario('Selecione a categoria e o estado de conservação.')
            return
        }

        if (modalidade === 'venda' && (
            !preco.trim() ||
            !Number.isFinite(Number(preco)) ||
            Number(preco) <= 0
        )) {
            setErroFormulario('Informe um preço maior que zero.')
            return
        }

        if (fotos.length < 1 || fotos.length > 10) {
            setErroFormulario('O anúncio deve possuir entre 1 e 10 fotos.')
            return
        }

        const dados = {
            titulo: titulo.trim(),
            descricao: descricao.trim(),
            modalidade,
            preco: modalidade === 'venda' ? Number(preco) : null,
            categoriaId: Number(categoriaId),
            estadoConservacao,
            localEntrega: localEntrega.trim(),
        }

        const novasFotos = fotos.flatMap((foto) =>
            foto.arquivo ? [foto.arquivo] : []
        )

        try {
            if (anuncio) {
                const fotosMantidas = fotos.flatMap((foto) =>
                    foto.id !== undefined ? [foto.id] : []
                )

                const capa = fotos[capaIndice]

                const dadosEdicao: EdicaoAnuncioPayload = {
                    ...dados,
                    fotosMantidas,
                    fotos: novasFotos,
                    ...(capa.id !== undefined
                        ? { capaId: capa.id }
                        : { capaIndice: novasFotos.indexOf(capa.arquivo!) }
                    ),
                }

                await onSalvar(dadosEdicao)
            } else {
                const dadosNovo: NovoAnuncioPayload = {
                    ...dados,
                    fotos: novasFotos,
                    capaIndice,
                }

                await onSalvar(dadosNovo)
            }
        } catch { }
    }

    if (carregandoListas) {
        return <Loading size="lg" />
    }

    if (erroListas) {
        return <div className={styles.erro}>{erroListas}</div>
    }

    return (
        <section className={styles.container}>
            <h1>{anuncio ? 'Editar anúncio' : 'Novo anúncio'}</h1>

            <p className={styles.subtitle}>
                {anuncio
                    ? 'Atualize as informações do seu anúncio.'
                    : 'Compartilhe seu produto com outros estudantes.'}
            </p>

            {(erroFormulario || erro) && (
                <div className={styles.erro} role="alert">
                    {erroFormulario || erro}
                </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
                <FormField label="Título" htmlFor="titulo">
                    <Input
                        id="titulo"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        placeholder="Título do anúncio"
                        maxLength={100}
                        required
                        disabled={carregando}
                    />
                </FormField>

                <FormField label="Descrição" htmlFor="descricao">
                    <textarea
                        id="descricao"
                        className={styles.textarea}
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        placeholder="Descreva seu produto"
                        maxLength={2000}
                        rows={5}
                        required
                        disabled={carregando}
                    />
                </FormField>

                <div className={styles.row}>
                    <FormField label="Modalidade" htmlFor="modalidade">
                        <Select
                            id="modalidade"
                            value={modalidade}
                            onChange={(e) => setModalidade(e.target.value as Modalidade)}
                            disabled={carregando}
                        >
                            <option value="venda">Venda</option>
                            <option value="doacao">Doação</option>
                        </Select>
                    </FormField>

                    {modalidade === 'venda' && (
                        <FormField label="Preço (R$)" htmlFor="preco">
                            <Input
                                id="preco"
                                type="number"
                                min="0.01"
                                max="9999999.99"
                                step="0.01"
                                value={preco}
                                onChange={(e) => setPreco(e.target.value)}
                                placeholder="0,00"
                                required
                                disabled={carregando}
                            />
                        </FormField>
                    )}
                </div>

                <div className={styles.row}>
                    <FormField label="Categoria" htmlFor="categoria">
                        <Select
                            id="categoria"
                            value={categoriaId}
                            onChange={(e) => setCategoriaId(e.target.value)}
                            required
                            disabled={carregando}
                        >
                            <option value="" disabled>Selecione a categoria</option>

                            {categorias.map((categoria) => (
                                <option key={categoria.id} value={categoria.id}>
                                    {categoria.nome}
                                </option>
                            ))}
                        </Select>
                    </FormField>

                    <FormField label="Estado de conservação" htmlFor="conservacao">
                        <Select
                            id="conservacao"
                            value={estadoConservacao}
                            onChange={(e) => setEstadoConservacao(
                                e.target.value as EstadoConservacao
                            )}
                            required
                            disabled={carregando}
                        >
                            <option value="" disabled>Selecione o estado</option>

                            {estados.map((estado) => (
                                <option key={estado.valor} value={estado.valor}>
                                    {estado.rotulo}
                                </option>
                            ))}
                        </Select>
                    </FormField>
                </div>

                <FormField label="Local de entrega" htmlFor="localEntrega">
                    <Input
                        id="localEntrega"
                        value={localEntrega}
                        onChange={(e) => setLocalEntrega(e.target.value)}
                        placeholder="Ex.: Bloco de Informática"
                        maxLength={200}
                        required
                        disabled={carregando}
                    />
                </FormField>

                <FormField label={`Fotos (${fotos.length}/10)`} htmlFor="fotos">
                    <input
                        id="fotos"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={adicionarFotos}
                        disabled={carregando || fotos.length >= 10}
                    />
                </FormField>

                <p className={styles.subtitle}>
                    Adicione de 1 a 10 fotos de até 5 MB cada.
                </p>

                <div className={styles.fotos}>
                    {fotos.map((foto, indice) => (
                        <div
                            key={foto.url}
                            className={`${styles.foto} ${
                                capaIndice === indice ? styles.capa : ''
                            }`}
                        >
                            <img src={foto.url} alt={`Foto ${indice + 1}`} />

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCapaIndice(indice)}
                                disabled={carregando}
                            >
                                {capaIndice === indice ? 'Capa selecionada' : 'Definir capa'}
                            </Button>

                            <Button
                                type="button"
                                variant="danger"
                                onClick={() => removerFoto(indice)}
                                disabled={carregando}
                            >
                                Remover
                            </Button>
                        </div>
                    ))}
                </div>

                <div className={styles.actions}>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancelar}
                        disabled={carregando}
                    >
                        Cancelar
                    </Button>

                    <Button type="submit" isLoading={carregando}>
                        {anuncio ? 'Salvar alterações' : 'Publicar anúncio'}
                    </Button>
                </div>
            </form>
        </section>
    )
}