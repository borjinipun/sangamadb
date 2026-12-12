import { Layout } from "../layout";

export default function NotFound() {
  return (
    <Layout title="Not found">
      <section class="notfound">
        <h1>404 &mdash; Page not found</h1>
        <p>We couldn&rsquo;t find the page you&rsquo;re looking for.</p>
        <p><a href="/">Return home</a></p>
      </section>
    </Layout>
  );
}
