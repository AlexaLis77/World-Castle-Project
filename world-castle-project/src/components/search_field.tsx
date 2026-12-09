export default function SearchField({search_data, onChange} : {search_data: string, onChange: Function}) {
    return (
        <div className="search-field-cont">
            <div className="search-input-field">
                <input
                    id="search-field"
                    type="text"
                    placeholder="Поиск..."
                    value={search_data}
                    onChange={(ev) => {
                        onChange(ev.target.value)
                    }}
                ></input>
            </div>
        </div>
    )
}