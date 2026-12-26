import { GrammarCourse } from "../../../../components/grammar-course";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <GrammarCourse key={slug} slug={slug}/>; }
