import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Preview,
    Text,
    Section,
    Button,
} from "@react-email/components";
import * as React from "react";

interface WelcomeEmailProps {
    name: string;
}

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => (
    <Html>
        <Head />
        <Preview>Bem-vindo à Nitro Repacks!</Preview>
        <Body style={main}>
            <Container style={container}>
                <Heading style={h1}>Bem-vindo, {name}!</Heading>
                <Text style={text}>
                    Estamos muito felizes em ter você conosco. Na Nitro Repacks, você encontra
                    os melhores produtos com qualidade garantida.
                </Text>
                <Section style={btnContainer}>
                    <Button
                        style={button}
                        href="https://nitro-repacks.com/nitro-repacks/products"
                    >
                        Ver Produtos
                    </Button>
                </Section>
                <Text style={text}>
                    Se tiver alguma dúvida, responda a este email.
                </Text>
            </Container>
        </Body>
    </Html>
);

const main = {
    backgroundColor: "#ffffff",
    fontFamily:
        '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
    margin: "0 auto",
    padding: "20px 0 48px",
};

const h1 = {
    color: "#333",
    fontSize: "24px",
    fontWeight: "bold",
    paddingTop: "32px",
    paddingBottom: "16px",
};

const text = {
    color: "#333",
    fontSize: "16px",
    lineHeight: "26px",
};

const btnContainer = {
    textAlign: "center" as const,
    marginTop: "32px",
    marginBottom: "32px",
};

const button = {
    backgroundColor: "#000000",
    borderRadius: "4px",
    color: "#fff",
    fontSize: "16px",
    textDecoration: "none",
    textAlign: "center" as const,
    display: "block",
    padding: "12px",
};

export default WelcomeEmail;
