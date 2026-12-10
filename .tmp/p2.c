int main(void)
{
    uint8_t i;

    emuart_init(UART_User, 115200);

    while (1)
    {
        for (i = 48; i <= 100; i++)
        {
            uart_send1(UART_User, i);
            Delay_ms(200);
        }
        uart_send_string(UART_User, "\\r\
");
        Delay_ms(800);
        printf("一轮发完\
");
    }
}