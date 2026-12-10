import './createPost.css'
import createPostRequisition from '../../Requisitions/createPost'
import { useMemo, useState } from 'react'
import SpecularButton from '../../MotionBits/SpecularButton';
import { Globe, parseGlobeLocation } from '@/Components/ui/globe';
export default function CreatePost({ section, setErrorMessage }) {
    const [loading, setLoading] = useState(false);
    const [activeInputs, setActiveInputs ] = useState(false)
    const [chartValue, setChartValue] = useState('');
    const [globeEnabled, setGlobeEnabled] = useState(false);
    const [globeLocation, setGlobeLocation] = useState('');
    const globeMarkers = useMemo(() => {
        const location = parseGlobeLocation(globeLocation);
        return location ? [{ location, size: 0.1 }] : [];
    }, [globeLocation]);
    const chartValueArray = chartValue
        .split(',')
        .map(value => value.trim())
        .filter(value => value !== '')
        .map(Number);
    const isValidChart = chartValueArray.every(Number.isFinite);
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (chartValue.trim() !== '' && !isValidChart) {
            setErrorMessage('Digite apenas números válidos para o gráfico.');
            return;
        }

        if (globeEnabled && globeLocation.trim() && !parseGlobeLocation(globeLocation)) {
            setErrorMessage('Localização inválida. Informe latitude, longitude entre -90 e 90 e -180 e 180.');
            return;
        }

        const formData = new FormData(e.target);

        await createPostRequisition(
            formData,
            setErrorMessage,
            setLoading
        );
    };
    return (
        <>
            <section className={`createPost  ${section == 'CreatePost' ? 'flex' : 'hidden'} flex-col gap-5 w-full`}>
                <header className='flex flex-col gap-1'>
                    <h1>Criar Post</h1>
                    <p className='text-sm text-gray'>Nessa seção, você cria posts, preencha os inputs e envia</p>
                </header>
                <form className='flex flex-col' onSubmit={handleSubmit} onReset={() => {
                    setChartValue('');
                    setGlobeEnabled(false);
                    setGlobeLocation('');
                }}>
                    <label htmlFor="title" className='text-lg'>Titulo <span className='text-red-600 text-lg font-bold'>*</span></label>
                    <input type="text" name="title" id="title" placeholder='Preencha o titulo' required minLength={3} maxLength={100} />
                    <label htmlFor="description" className='text-lg'>Descrição <span className='text-red-600 text-lg font-bold'>*</span></label>
                    <textarea name="description" id="description" placeholder='Digite sua descrição' required minLength={10} maxLength={1000} />
                    <p className='text-sm text-gray'>A partir daqui não é obrigatorio preencher os inputs</p>
                    <label htmlFor="image" className='text-lg'>Imagem</label>
                    <input type="file" name="image" id="image" accept='image/*' />
                    <p className={`text-sm cursor-pointer text-blue-600 ${activeInputs ? 'hidden' : 'flex'}`} onClick={() => setActiveInputs(prev => !prev)}>Mais Personalização ∨</p>
                    <label htmlFor='chart_value' className={`${activeInputs ? 'flex': 'hidden'}`}>Valores dos graficos</label>
                    <input type="text" className={`${activeInputs ? 'flex': 'hidden'}`} name="chart_value" id="chart_value" pattern="-?\d+(\.\d+)?(\s*,\s*-?\d+(\.\d+)?)*" placeholder='Digite os valores, exemplo 10,20,30' value={chartValue} onChange={(e) => setChartValue(e.target.value)} />
                    <label htmlFor='chart_type' className={`${activeInputs ? 'flex': 'hidden'}`}>Tipo do grafico</label>
                    <select name="chart_type" id="chart_type" className={`${activeInputs ? 'flex': 'hidden'}`}>
                        <option value="bar">Barra</option>
                        <option value="line">Linha</option>
                    </select>
                    <label className={`${activeInputs ? 'flex': 'hidden'}`} htmlFor="linkQrCode">Link para gerar qrcode</label>
                    <input type="url" className={`${activeInputs ? 'flex': 'hidden'}`} name="linkQrCode" id="linkQrCode" placeholder='Coloque um link em formato de texto'/>
                    <label htmlFor="globe" className={`${activeInputs ? 'flex' : 'hidden'}`}>Adicionar Globo Terrestre</label>
                    <select
                        name="globe"
                        id="globe"
                        className={`${activeInputs ? 'flex' : 'hidden'}`}
                        value={globeEnabled ? 'yes' : 'no'}
                        onChange={(event) => setGlobeEnabled(event.target.value === 'yes')}
                    >
                        <option value="no">Não</option>
                        <option value="yes">Sim</option>
                    </select>
                    {globeEnabled && (
                        <>
                            <label htmlFor="globe_locations">Localização (latitude, longitude; opcional)</label>
                            <input
                                type="text"
                                name="globe_locations"
                                id="globe_locations"
                                placeholder="Ex.: -23.5505, -46.6333"
                                value={globeLocation}
                                onChange={(event) => setGlobeLocation(event.target.value)}
                                aria-invalid={Boolean(globeLocation.trim() && !parseGlobeLocation(globeLocation))}
                            />
                            {globeLocation.trim() && !parseGlobeLocation(globeLocation) && (
                                <p className="text-sm text-red-600" role="alert">
                                    Informe uma latitude entre -90 e 90 e longitude entre -180 e 180.
                                </p>
                            )}
                            <Globe markers={globeMarkers} className="max-w-80" />
                        </>
                    )}
                    <p className={`text-sm cursor-pointer text-blue-600 ${activeInputs ? 'flex' : 'hidden'}`} onClick={() => setActiveInputs(prev => !prev)}>Menos Personalização ∧</p>
                    <div className="buttons flex flex-wrap gap-3 mt-8!">
                        <SpecularButton size="md" type='submit' className='w-full max-w-28 h-12' disabled={loading}>
                            {loading ? 'Enviando...' : 'Enviar'}
                        </SpecularButton>
                        <SpecularButton size="md" type='reset' className='w-full max-w-28 h-12' tint="#ef4444" lineColor="#ef4444" textColor="#ef4444">Reset</SpecularButton>
                    </div>
                </form>
            </section>
        </>
    )
}