trace_port: equ 0
max_input_high: equ $40
max_frame_high: equ 4

org 0

decode_delta:
    call init_input
    jp c,delta_bad
    call reset_trace_state
    call read_byte
    jp c,delta_bad
    ld (frame_left),a
    call read_byte
    jp c,delta_bad
    ld (frame_left+1),a
    call check_frame_count
    jp c,delta_bad
    ld hl,(frame_left)
    ld (frame_left),hl
    ld a,h
    or l
    jp z,delta_ok
    call read_byte
    jp c,delta_bad
    ld (wait_count),a
    xor a
    ld (end_idle),a

delta_frame:
    xor a
    ld (trace_state+11),a
    ld (event_flag),a
    ld a,(end_idle)
    or a
    jp nz,delta_emit
    ld a,(wait_count)
    or a
    jp z,delta_event
    dec a
    ld (wait_count),a
    jp delta_emit

delta_event:
    ld a,1
    ld (event_flag),a
    call read_byte
    jp c,delta_bad
    ld (mask_low),a
    call read_byte
    jp c,delta_bad
    ld (mask_high),a
    and $fe
    jp nz,delta_bad

    ld a,(mask_low)
    bit 0,a
    jr z,delta_field1
    call read_byte
    jp c,delta_bad
    ld (trace_state),a
    call read_byte
    jp c,delta_bad
    ld (trace_state+1),a

delta_field1:
    ld a,(mask_low)
    bit 1,a
    jr z,delta_field2
    call read_byte
    jp c,delta_bad
    ld (trace_state+2),a

delta_field2:
    ld a,(mask_low)
    bit 2,a
    jr z,delta_field3
    call read_byte
    jp c,delta_bad
    ld (trace_state+3),a
    call read_byte
    jp c,delta_bad
    ld (trace_state+4),a

delta_field3:
    ld a,(mask_low)
    bit 3,a
    jr z,delta_field4
    call read_byte
    jp c,delta_bad
    ld (trace_state+5),a

delta_field4:
    ld a,(mask_low)
    bit 4,a
    jr z,delta_field5
    call read_byte
    jp c,delta_bad
    ld (trace_state+6),a
    call read_byte
    jp c,delta_bad
    ld (trace_state+7),a

delta_field5:
    ld a,(mask_low)
    bit 5,a
    jr z,delta_field6
    call read_byte
    jp c,delta_bad
    ld (trace_state+8),a

delta_field6:
    ld a,(mask_low)
    bit 6,a
    jr z,delta_field7
    call read_byte
    jp c,delta_bad
    ld (trace_state+9),a

delta_field7:
    ld a,(mask_low)
    bit 7,a
    jr z,delta_reset
    call read_byte
    jp c,delta_bad
    ld (trace_state+10),a

delta_reset:
    ld a,(mask_high)
    and 1
    ld (trace_state+11),a

delta_emit:
    call emit_trace_state
    call decrement_frame_count
    jr z,delta_ok
    ld a,(event_flag)
    or a
    jp z,delta_frame
    ld a,(input_left)
    ld c,a
    ld a,(input_left+1)
    or c
    jr z,delta_idle
    call read_byte
    jp c,delta_bad
    ld (wait_count),a
    jp delta_frame

delta_idle:
    ld a,1
    ld (end_idle),a
    jp delta_frame

delta_ok:
    xor a
    ret

delta_bad:
    ld a,1
    ret

decode_raw:
    call init_input
    jp c,raw_bad
    call read_byte
    jp c,raw_bad
    ld (frame_left),a
    call read_byte
    jp c,raw_bad
    ld (frame_left+1),a
    call check_frame_count
    jp c,raw_bad

raw_frame:
    ld hl,(frame_left)
    ld a,h
    or l
    jr z,raw_ok
    ld b,12
raw_value:
    call read_byte
    jp c,raw_bad
    out (trace_port),a
    djnz raw_value
    call decrement_frame_count
    jr raw_frame

raw_ok:
    xor a
    ret

raw_bad:
    ld a,1
    ret

init_input:
    ld a,b
    cp max_input_high
    jr c,init_input_valid
    jr nz,init_input_bad
    ld a,c
    or a
    jr nz,init_input_bad
init_input_valid:
    ld (input_ptr),hl
    ld (input_left),bc
    or a
    ret
init_input_bad:
    scf
    ret

read_byte:
    ld a,(input_left)
    ld h,a
    ld a,(input_left+1)
    or h
    jr z,read_byte_bad
    ld hl,(input_ptr)
    ld a,(hl)
    inc hl
    ld (input_ptr),hl
    ld (read_value),a
    ld hl,(input_left)
    dec hl
    ld (input_left),hl
    ld a,(read_value)
    or a
    ret
read_byte_bad:
    scf
    ret

check_frame_count:
    ld a,(frame_left+1)
    cp max_frame_high
    jr c,check_frame_ok
    jr nz,check_frame_bad
    ld a,(frame_left)
    or a
    jr nz,check_frame_bad
check_frame_ok:
    or a
    ret
check_frame_bad:
    scf
    ret

decrement_frame_count:
    ld hl,(frame_left)
    dec hl
    ld (frame_left),hl
    ld a,h
    or l
    ret

reset_trace_state:
    ld hl,initial_trace_state
    ld de,trace_state
    ld bc,12
    ldir
    ret

emit_trace_state:
    ld a,(trace_state)
    out (trace_port),a
    ld a,(trace_state+1)
    out (trace_port),a
    ld a,(trace_state+2)
    out (trace_port),a
    ld a,(trace_state+3)
    out (trace_port),a
    ld a,(trace_state+4)
    out (trace_port),a
    ld a,(trace_state+5)
    out (trace_port),a
    ld a,(trace_state+6)
    out (trace_port),a
    ld a,(trace_state+7)
    out (trace_port),a
    ld a,(trace_state+8)
    out (trace_port),a
    ld a,(trace_state+9)
    out (trace_port),a
    ld a,(trace_state+10)
    out (trace_port),a
    ld a,(trace_state+11)
    out (trace_port),a
    ret

delta_data_start:
input_ptr: dw 0
input_left: dw 0
frame_left: dw 0
mask_low: db 0
mask_high: db 0
wait_count: db 0
end_idle: db 0
event_flag: db 0
read_value: db 0
initial_trace_state: db 0,0,15,0,0,15,0,0,15,0,15,0
trace_state: db 0,0,15,0,0,15,0,0,15,0,15,0
delta_data_end:
