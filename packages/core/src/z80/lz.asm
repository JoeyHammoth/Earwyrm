.include "delta.asm"

lz_buffer: equ $8000
lz_buffer_end: equ $c000
lz_buffer_end_high: equ $c0

lz_code_start:
decode_lz:
    call init_input
    jp c,lz_bad
    call read_byte
    jp c,lz_bad
    cp 3
    jp nc,lz_bad
    ld (lz_base),a
    ld ix,lz_buffer

lz_token:
    ld a,(input_left)
    ld c,a
    ld a,(input_left+1)
    or c
    jp z,lz_done
    call read_byte
    jp c,lz_bad
    cp $80
    jr nc,lz_copy
    inc a
    ld b,a

lz_literal:
    call read_byte
    jp c,lz_bad
    call lz_write_byte
    jp c,lz_bad
    djnz lz_literal
    jp lz_token

lz_copy:
    sub 125
    ld (copy_count),a
    call read_byte
    jp c,lz_bad
    ld (backref_offset),a
    call read_byte
    jp c,lz_bad
    ld (backref_offset+1),a
    ld a,(backref_offset)
    ld c,a
    ld a,(backref_offset+1)
    or c
    jp z,lz_bad

    push ix
    pop hl
    ld de,lz_buffer
    or a
    sbc hl,de
    ld de,(backref_offset)
    or a
    sbc hl,de
    jp c,lz_bad

    push ix
    pop hl
    ld de,(backref_offset)
    or a
    sbc hl,de
    push hl
    pop iy
    ld a,(copy_count)
    ld b,a

lz_copy_loop:
    push ix
    pop hl
    ld a,h
    cp lz_buffer_end_high
    jp nc,lz_bad
    ld a,(iy+0)
    ld (ix+0),a
    inc iy
    inc ix
    djnz lz_copy_loop
    jp lz_token

decode_lz_delta:
    call decode_lz
    or a
    ret nz
    ld a,(lz_base)
    cp 1
    jp nz,lz_bad
    ld hl,lz_buffer
    ld bc,(lz_length)
    jp decode_delta

lz_done:
    push ix
    pop hl
    ld de,lz_buffer
    or a
    sbc hl,de
    ld (lz_length),hl
    xor a
    ret

lz_bad:
    ld a,1
    ret

lz_write_byte:
    ld c,a
    push ix
    pop hl
    ld a,h
    cp lz_buffer_end_high
    jr nc,lz_write_bad
    ld a,c
    ld (ix+0),a
    inc ix
    or a
    ret
lz_write_bad:
    scf
    ret

lz_code_end:
lz_data_start:
lz_base: db 0
lz_length: dw 0
backref_offset: dw 0
copy_count: db 0
lz_data_end:
