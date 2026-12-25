// Wraps a chart so screen readers get its figures as a table instead of an
// unlabelled drawing.
export default function Chart({ title, data, children }: {
    title: string;
    data: [string, number][];
    children: React.ReactNode;
}) {
    return (
        <>
            <div aria-hidden="true" className="h-full w-full">{children}</div>
            <div className="sr-only">
                <table>
                    <caption>{title}</caption>
                    <tbody>
                        {data.map(([name, value]) => (
                            <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
