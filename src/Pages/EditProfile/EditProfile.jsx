import './editProfile.css'
import { useState } from 'react'
import zxcvbn from "zxcvbn";

import editProfileRequisition from '../../Requisitions/editProfile'
import SpecularButton from '../../MotionBits/SpecularButton';
export default function EditProfile({ section, setSection, setErrorMessage }) {
    const [activeField, setActiveField] = useState(null)
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false)
    const passwordStrength = zxcvbn(password).score;
    
      const strengthLabels = [
        "Muito fraca",
        "Fraca",
        "Razoável",
        "Forte",
        "Muito forte",
      ];
    const toggleField = (field) => {
        setActiveField(activeField === field ? null : field)
    }
    const handleSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(event.target);
        await editProfileRequisition(formData, setErrorMessage, setLoading);
    }
    return (
        <>
            <section className={`editProfile w-full ${section == 'editProfile' ? 'flex' : 'hidden'} flex-col justify-center  gap-3 `}>
                <header>
                    <h1>Editar Seu perfil</h1>
                    <p className='text-gray'>Nessa sessão você pode editar seu perfil</p>
                    <SpecularButton size="sm" style={{ padding: 0 }} className={`buttonRemove fixed top-6 left-4 w-8 h-8 rounded-full bg-transparent ${activeField ? 'hidden' : 'flex items-center justify-center'}`} onClick={() => { setSection('Profile') }}>X</SpecularButton>
                </header>
                {activeField === null ? (
                    <div className='editProfileFields flex flex-col gap-3'>
                        <SpecularButton size="md" type='button' className='editProfileButton' onClick={() => toggleField('name')}>Editar Nome</SpecularButton>
                        <SpecularButton size="md" type='button' className='editProfileButton' onClick={() => toggleField('photo')}>Editar Foto</SpecularButton>
                        <SpecularButton size="md" type='button' className='editProfileButton' onClick={() => toggleField('description')}>Editar Descrição</SpecularButton>
                        <SpecularButton size="md" type='button' className='editProfileButton' onClick={() => toggleField('email')}>Editar Email</SpecularButton>
                        <SpecularButton size="md" type='button' className='editProfileButton' onClick={() => toggleField('password')}>Editar Senha</SpecularButton>
                    </div>
                ) : (
                    <form
                        className='editProfileField'
                        onSubmit={handleSubmit}
                    >
                        <SpecularButton size="sm" type='button' style={{ padding: 0 }} className='buttonRemove fixed top-4 left-4 w-8! h-8 rounded-full bg-transparent' onClick={() => { setActiveField(null) }}>X</SpecularButton>


                        {activeField === 'name' && (
                            <div className='inputGroup'>
                                <label htmlFor='editName'>Nome</label>
                                <input id='editName' name='name' type='text' placeholder='Digite seu nome' minLength={3} maxLength={100} />
                            </div>
                        )}
                        {activeField === 'photo' && (
                            <div className='inputGroup'>
                                <label htmlFor='editPhoto'>Foto de perfil</label>
                                <input id='editPhoto' name='photo' type='file' accept='image/*' />
                            </div>
                        )}
                        {activeField === 'description' && (
                            <div className='inputGroup'>
                                <label htmlFor='editDescription'>Descrição</label>
                                <textarea id='editDescription' name='description' placeholder='Digite sua descrição' minLength={5} maxLength={100} />
                            </div>
                        )}
                        {activeField === 'email' && (
                            <div className='inputGroup'>
                                <label htmlFor='editEmail'>Email</label>
                                <input id='editEmail' name='email' type='email' placeholder='Digite seu email' />
                            </div>
                        )}
                        {activeField === 'password' && (
                            <>
                                <div className='inputGroup'>
                                    <label htmlFor='editPassword'>Senha</label>
                                    <input id='editPassword' name='password' type='password' placeholder='Digite sua nova senha' value={password}
                                        onChange={(event) => setPassword(event.target.value)} />
                                </div>
                                {password && (
                                    <div className="w-full text-left">
                                        <div className="flex gap-1 mt-2">
                                            {[0, 1, 2, 3].map((level) => (
                                                <div
                                                    key={level}
                                                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${level < passwordStrength
                                                        ? [
                                                            "bg-red-500",
                                                            "bg-orange-500",
                                                            "bg-yellow-400",
                                                            "bg-green-500",
                                                        ][passwordStrength - 1]
                                                        : "bg-gray-300"
                                                        }`}
                                                />
                                            ))}
                                        </div>

                                        <p className="text-sm mt-1">
                                            Força da senha: {strengthLabels[passwordStrength]}
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                        <SpecularButton
                            size="md"
                            type='submit'
                            className='editProfileSubmit'
                            disabled={loading || (activeField === 'password' && password.length > 0 && passwordStrength < 3)}
                        >
                            {loading ? 'Enviando...' : 'Enviar'}    
                        </SpecularButton>
                    </form>
                )}
            </section >
        </>
    )
}
