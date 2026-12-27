import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Preview,
    Section,
    Text,
} from "@react-email/components";

export type OrderEmailItem = {
    name: string;
    quantity: number;
    price: number;
};

export type OrderEmailProps = {
    orderCode: string;
    customerName: string;
    recipientName: string;
    deliveryTime: string;
    totalAmount: number;
    items: OrderEmailItem[];
};

function rupiah(value: number): string {
    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}`;
}

export default function OrderEmail({
    orderCode,
    customerName,
    recipientName,
    deliveryTime,
    totalAmount,
    items,
}: OrderEmailProps) {
    return (
        <Html lang="id">
            <Head />
            <Preview>Pesanan baru {orderCode} dari {customerName}</Preview>
            <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#222222" }}>
                <Container style={{ maxWidth: 560, margin: "0 auto", padding: "32px 24px" }}>
                    <Heading style={{ fontSize: 24, margin: "0 0 16px" }}>Pesanan baru masuk</Heading>
                    <Text style={{ fontSize: 16, lineHeight: "24px", margin: "0 0 8px" }}>
                        <strong>Kode:</strong> {orderCode}
                    </Text>
                    <Text style={{ fontSize: 16, lineHeight: "24px", margin: "0 0 8px" }}>
                        <strong>Pemesan:</strong> {customerName}
                    </Text>
                    <Text style={{ fontSize: 16, lineHeight: "24px", margin: "0 0 8px" }}>
                        <strong>Penerima:</strong> {recipientName}
                    </Text>
                    <Text style={{ fontSize: 16, lineHeight: "24px", margin: "0 0 16px" }}>
                        <strong>Jadwal kirim:</strong> {deliveryTime}
                    </Text>
                    <Hr style={{ borderColor: "#DDDDDD", margin: "16px 0" }} />
                    <Section>
                        {items.map((item, index) => (
                            <Text key={index} style={{ fontSize: 15, lineHeight: "22px", margin: "0 0 6px" }}>
                                {item.quantity}x {item.name} — {rupiah(item.price * item.quantity)}
                            </Text>
                        ))}
                    </Section>
                    <Hr style={{ borderColor: "#DDDDDD", margin: "16px 0" }} />
                    <Text style={{ fontSize: 16, fontWeight: 700, margin: "0 0 24px" }}>
                        Total estimasi: {rupiah(totalAmount)}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#6A6A6A", margin: 0 }}>
                        Notifikasi otomatis dari website HWest Florist.
                    </Text>
                </Container>
            </Body>
        </Html>
    );
}
