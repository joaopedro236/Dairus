export default function SearchProfileActive({section,profileActive}){
    return (
        <>
            <section className={`searchProfileActive ${section == 'searchProfileActive' ? 'flex' : 'hidden'}`}>
                <h1>search</h1>
            </section>
        </>
    )
}